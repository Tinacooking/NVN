import { getAIConfig } from '@/lib/ai/config';
import { cacheGet, cacheSet, makeCacheKey } from './cache';
import { buildAstroPrompt } from './prompt';
import { renderAstroRule } from './rule-renderer';
import type { AstroInterpretationRequest, AstroInterpretationResult } from './types';

const NATAL_REQUIRED = ['## Mở đầu','## Dấu ấn cốt lõi','## Hành trình nội tâm','## Các chương cuộc đời','## Các chu kỳ và bước ngoặt','## Lời kết cho câu hỏi của bạn','## Câu hỏi tự đối chiếu','## Ghi chú'];
const SR_REQUIRED = ['## 1. Tóm tắt năm','## 2. Bức tranh tổng thể của năm','## 3. Cung Mọc SR và chủ tinh năm','## 4. Trọng tâm năm: Mặt Trời SR','## 5. Nhịp cảm xúc: Mặt Trăng SR','## 6. Các hành tinh khác và đối chiếu với natal','## 7. Các lớp dự báo khác trong năm','## 8. Bảng đánh giá các mảng','## 9. Từng mảng đời sống trong năm','## 10. Dòng thời gian trong năm','## 11. Lời khuyên cho năm','## 12. Chuẩn bị cho năm sau','## 13. Câu hỏi kiểm chứng','## 14. Ghi chú'];

type Provider = 'gemini' | 'openrouter';
export type AstroMeta = { provider: string; cacheHit: boolean; warning?: string | null; promptVersion: string };
export type AstroStreamEvent = { meta: AstroMeta } | { delta: { text: string } } | { done: true; text: string; provider: 'gemini'|'openrouter'|'rule'; warning?: string };

function getCfg() {
  const config = getAIConfig();
  const override = process.env.ASTRO_AI_PROVIDER as typeof config.provider | undefined;
  const provider = override === 'gemini' || override === 'openrouter' || override === 'rule' ? override : config.provider;
  return { ...config, provider, openRouterModel: process.env.ASTRO_OPENROUTER_MODEL || config.openRouterModel, geminiModel: process.env.ASTRO_GEMINI_MODEL || config.geminiModel };
}

function missingHeadings(text: string, chartType: 'natal' | 'solar-return') {
  const req = chartType === 'solar-return' ? SR_REQUIRED : NATAL_REQUIRED;
  const missing = req.filter((h) => !text.includes(h));
  if (!/●●●|●●○|●○○/.test(text)) missing.push('confidence-markers');
  if (!/Không thay thế tư vấn y tế, tâm lý, tài chính hay pháp lý/.test(text)) missing.push('disclaimer');
  return missing;
}
function isBadOutput(text: string, chartType: 'natal' | 'solar-return') {
  const missing = missingHeadings(text, chartType);
  const required = chartType === 'solar-return' ? SR_REQUIRED : NATAL_REQUIRED;
  const headingMiss = missing.filter((m) => m.startsWith('##')).length;
  return headingMiss >= 4 || missing.includes('disclaimer') || text.length < 800 || headingMiss / required.length > 0.35;
}

function cacheKey(input: AstroInterpretationRequest) {
  const cfg = getCfg();
  return makeCacheKey(['astro-v4', cfg.promptVersion, cfg.provider, cfg.openRouterModel, cfg.geminiModel, input.chart.chartType, input.chart.meta.returnYear, (input.chart as any).input?.gender, input.question, input.chart.subject, input.natalChart?.subject, input.timeline?.fromDate, input.timeline?.toDate, input.timeline?.transitLocation?.city, input.timeline?.events?.slice(0,8)?.map((e:any)=>e.id), input.chart.planets?.map((p:any)=>[p.name,p.sign,p.house,p.degree]), input.chart.aspects?.slice(0,8)]);
}

function errorReason(provider: Provider, e: any, timeoutMs: number) {
  const msg = String(e?.message || e || '');
  if (e?.name === 'AbortError') return `${provider} timeout ${timeoutMs}ms`;
  if (/429|quota|rate limit|resource_exhausted/i.test(msg)) return `${provider} quota/rate limit`;
  return `${provider} lỗi: ${msg.slice(0, 160)}`;
}

async function* streamGemini(prompt: string, chartType: 'natal'|'solar-return'): AsyncGenerator<string> {
  const cfg = getCfg();
  if (!cfg.geminiApiKey) throw new Error('Missing GEMINI_API_KEY');
  const timeoutMs = Math.min(Math.max(cfg.timeoutMs, 45000), 90000);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${cfg.geminiModel}:streamGenerateContent?alt=sse&key=${cfg.geminiApiKey}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: prompt }] }], generationConfig: { temperature: 0.4, maxOutputTokens: chartType === 'solar-return' ? 5500 : 4500 } }),
      signal: controller.signal,
    });
    if (!res.ok) throw new Error(`Gemini HTTP ${res.status}: ${(await res.text()).slice(0,300)}`);
    if (!res.body) throw new Error('Gemini no body');
    const reader = res.body.getReader(); const dec = new TextDecoder(); let buf = '';
    while (true) {
      const { done, value } = await reader.read(); if (done) break;
      buf += dec.decode(value, { stream: true });
      const lines = buf.split('\n'); buf = lines.pop() || '';
      for (const line of lines) {
        if (!line.startsWith('data:')) continue;
        const data = line.slice(5).trim(); if (!data || data === '[DONE]') continue;
        try {
          const json = JSON.parse(data);
          const text = json?.candidates?.[0]?.content?.parts?.map((p: any) => p?.text || '').join('');
          if (text) yield text;
        } catch {}
      }
    }
  } finally { clearTimeout(timer); }
}

async function* streamOpenRouter(prompt: string, chartType: 'natal'|'solar-return'): AsyncGenerator<string> {
  const cfg = getCfg();
  if (!cfg.openRouterApiKey) throw new Error('Missing OPENROUTER_API_KEY');
  const timeoutMs = Math.min(Math.max(cfg.timeoutMs, 60000), 120000);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${cfg.openRouterApiKey}`, 'HTTP-Referer': process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000', 'X-Title': 'NVN Astrology' },
      body: JSON.stringify({
        model: cfg.openRouterModel, temperature: 0.4, max_tokens: (chartType === 'solar-return' ? 5500 : 4500), stream: true,
        messages: [
          { role: 'system', content: 'Bạn là chuyên gia chiêm tinh cao cấp. Viết Markdown hoàn chỉnh, sâu, cá nhân hóa, prose-first; hạn chế bullet trừ bảng/mục bắt buộc. Không bịa dữ liệu. Không phán định mệnh. Không y khoa/pháp lý/đầu tư.' },
          { role: 'user', content: prompt },
        ],
      }),
      signal: controller.signal,
    });
    if (!res.ok) throw new Error(`OpenRouter HTTP ${res.status}: ${(await res.text()).slice(0,300)}`);
    if (!res.body) throw new Error('OpenRouter no body');
    const reader = res.body.getReader(); const dec = new TextDecoder(); let buf = '';
    while (true) {
      const { done, value } = await reader.read(); if (done) break;
      buf += dec.decode(value, { stream: true });
      const lines = buf.split('\n'); buf = lines.pop() || '';
      for (const line of lines) {
        if (!line.startsWith('data:')) continue;
        const data = line.slice(5).trim(); if (!data || data === '[DONE]') continue;
        try {
          const json = JSON.parse(data);
          const delta = json?.choices?.[0]?.delta;
          const content = typeof delta?.content === 'string' ? delta.content : Array.isArray(delta?.content) ? delta.content.map((p:any)=>p?.text||'').join('') : '';
          if (content) yield content;
        } catch {}
      }
    }
  } finally { clearTimeout(timer); }
}

async function collect(provider: Provider, prompt: string, chartType: 'natal'|'solar-return') {
  let text = '';
  const gen = provider === 'gemini' ? streamGemini(prompt, chartType) : streamOpenRouter(prompt, chartType);
  for await (const chunk of gen) text += chunk;
  return text.trim();
}

export async function* interpretAstroStream(input: AstroInterpretationRequest): AsyncGenerator<AstroStreamEvent> {
  const cfg = getCfg();
  const chartType = input.chart.chartType;
  const key = cacheKey(input);
  const cached = cacheGet(key);
  if (cached) {
    yield { meta: { provider: cfg.provider === 'rule' ? 'rule' : cfg.provider, cacheHit: true, warning: null, promptVersion: cfg.promptVersion } };
    yield { delta: { text: cached } };
    yield { done: true, text: cached, provider: (cfg.provider === 'rule' ? 'rule' : cfg.provider) as any, warning: undefined };
    return;
  }

  const prompt = buildAstroPrompt(input);
  const providers: Provider[] = cfg.provider === 'openrouter' ? ['openrouter','gemini'] : cfg.provider === 'gemini' ? ['gemini','openrouter'] : [];
  const reasons: string[] = [];

  let sentMeta = false;
  for (const provider of providers) {
    const hasKey = provider === 'gemini' ? !!cfg.geminiApiKey : !!cfg.openRouterApiKey;
    if (!hasKey) { reasons.push(`Thiếu ${provider === 'gemini' ? 'GEMINI_API_KEY' : 'OPENROUTER_API_KEY'}`); continue; }
    if (sentMeta) break;
    try {
      let text = '';
      let first = true;
      const gen = provider === 'gemini' ? streamGemini(prompt, chartType) : streamOpenRouter(prompt, chartType);
      for await (const chunk of gen) {
        if (first) {
          yield { meta: { provider, cacheHit: false, warning: reasons.length ? reasons.join(' | ') : null, promptVersion: cfg.promptVersion } };
          sentMeta = true;
          first = false;
        }
        text += chunk;
        yield { delta: { text: chunk } };
      }
      text = text.trim();
      if (!text) throw new Error('Empty response');
      const missing = missingHeadings(text, chartType);
      if (isBadOutput(text, chartType)) {
        const warning = [...reasons, `AI output thiếu format: ${missing.slice(0,6).join(', ')}`].join(' | ');
        cacheSet(key, text, cfg.cacheTtlSec);
        yield { done: true, text, provider, warning };
        return;
      }
      const warning = [...reasons, ...(missing.length ? [`AI output thiếu nhẹ: ${missing.slice(0,4).join(', ')}`] : [])].join(' | ') || undefined;
      cacheSet(key, text, cfg.cacheTtlSec);
      yield { done: true, text, provider, warning };
      return;
    } catch (e: any) {
      reasons.push(errorReason(provider, e, provider === 'gemini' ? Math.min(Math.max(cfg.timeoutMs,45000),90000) : Math.min(Math.max(cfg.timeoutMs,60000),120000)));
      if (sentMeta) {
        const warning = reasons.join(' | ');
        yield { done: true, text: '', provider, warning };
        return;
      }
    }
  }

  // fallback rule
  const warning = reasons.join(' | ') || 'AI provider không khả dụng, đã fallback rule-based';
  const text = renderAstroRule(input);
  cacheSet(key, text, cfg.cacheTtlSec);
  yield { meta: { provider: 'rule', cacheHit: false, warning, promptVersion: cfg.promptVersion } };
  yield { delta: { text } };
  yield { done: true, text, provider: 'rule', warning };
}

export async function interpretAstro(input: AstroInterpretationRequest): Promise<AstroInterpretationResult> {
  let text = ''; let provider: any = 'rule'; let warning: string | undefined; let cacheHit = false; let promptVersion = getCfg().promptVersion;
  for await (const ev of interpretAstroStream(input)) {
    if ('meta' in ev) { provider = ev.meta.provider; cacheHit = ev.meta.cacheHit; warning = ev.meta.warning || undefined; promptVersion = ev.meta.promptVersion; }
    if ('delta' in ev) text += ev.delta.text;
    if ('done' in ev) { text = ev.text; provider = ev.done ? ev.provider : provider; warning = ev.warning || warning; }
  }
  return { text, provider, promptVersion, cacheHit, warning };
}
