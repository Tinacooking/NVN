import { getAIConfig, isGeminiEnabled, isOpenRouterEnabled } from '@/lib/ai/config';
import { cacheGet, cacheSet, makeCacheKey } from '@/lib/ziwei/interpretation/cache';
import { renderTarotRule } from './rule-renderer';
import { buildTarotPrompt } from './prompt';
import type { TarotInterpretationRequest, TarotInterpretationResult } from './types';

async function generateGemini(prompt: string): Promise<string> {
  const config = getAIConfig();
  if (!config.geminiApiKey) throw new Error('Missing GEMINI_API_KEY');
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), config.timeoutMs);
  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(config.geminiModel)}:generateContent?key=${encodeURIComponent(config.geminiApiKey)}`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.5, maxOutputTokens: 2048 },
      }),
    });
    if (!res.ok) throw new Error(`Gemini HTTP ${res.status}: ${(await res.text().catch(() => '')).slice(0, 200)}`);
    const data = await res.json() as any;
    const text = data?.candidates?.[0]?.content?.parts?.map((p: any) => p?.text || '').join('').trim();
    if (!text) throw new Error('Gemini empty response');
    return text;
  } finally { clearTimeout(timer); }
}

async function generateOpenRouter(prompt: string, model: string, timeoutMs: number): Promise<string> {
  const config = getAIConfig();
  if (!config.openRouterApiKey) throw new Error('Missing OPENROUTER_API_KEY');
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${config.openRouterApiKey}`,
        'HTTP-Referer': process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000',
        'X-Title': 'NVN Tarot',
      },
      body: JSON.stringify({
        model,
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.5,
        max_tokens: 2048,
      }),
      signal: controller.signal,
    });
    if (!res.ok) throw new Error(`OpenRouter HTTP ${res.status}: ${(await res.text().catch(() => '')).slice(0, 200)}`);
    const data = await res.json();
    const text = data?.choices?.[0]?.message?.content?.trim();
    if (!text) throw new Error('Empty OpenRouter response');
    return text;
  } finally { clearTimeout(timer); }
}

function getTarotProviderConfig() {
  const config = getAIConfig();
  const override = process.env.TAROT_AI_PROVIDER as typeof config.provider | undefined;
  const provider = override === 'gemini' || override === 'openrouter' || override === 'rule' ? override : config.provider;
  const openRouterModel = process.env.TAROT_OPENROUTER_MODEL || config.openRouterModel;
  return { ...config, provider, openRouterModel };
}

export async function interpretTarot(input: TarotInterpretationRequest): Promise<TarotInterpretationResult> {
  const config = getTarotProviderConfig();
  const lang = input.lang ?? 'vi';
  const key = makeCacheKey([
    'tarot', config.promptVersion, config.provider, config.openRouterModel, config.geminiModel, lang, input.deck.id, input.spread.id,
    input.question?.trim() || '',
    input.cards.map((c) => `${c.positionId}:${c.card.id}:${c.reversed ? 'r' : 'u'}`).join('|'),
  ]);
  const cached = cacheGet(key);
  if (cached) return { text: cached, provider: config.provider === 'rule' ? 'rule' : config.provider, promptVersion: config.promptVersion, cacheHit: true };

  const prompt = buildTarotPrompt(input);
  if (config.provider === 'openrouter' && config.openRouterApiKey) {
    try {
      const text = await generateOpenRouter(prompt, config.openRouterModel, config.timeoutMs);
      cacheSet(key, text, config.cacheTtlSec);
      return { text, provider: 'openrouter', promptVersion: config.promptVersion, cacheHit: false };
    } catch { /* fallback rule */ }
  }
  if (config.provider === 'gemini' && config.geminiApiKey) {
    try {
      const text = await generateGemini(prompt);
      cacheSet(key, text, config.cacheTtlSec);
      return { text, provider: 'gemini', promptVersion: config.promptVersion, cacheHit: false };
    } catch { /* fallback rule */ }
  }

  const text = renderTarotRule(input);
  cacheSet(key, text, config.cacheTtlSec);
  return { text, provider: 'rule', promptVersion: config.promptVersion, cacheHit: false };
}
