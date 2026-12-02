export type AIProvider = 'rule' | 'gemini' | 'openrouter';

export interface AIConfig {
  provider: AIProvider;
  geminiApiKey?: string;
  geminiModel: string;
  openRouterApiKey?: string;
  openRouterModel: string;
  timeoutMs: number;
  cacheTtlSec: number;
  promptVersion: string;
}

const DEFAULT_GEMINI_MODEL = 'gemini-3-flash-preview';
const DEFAULT_OPENROUTER_MODEL = 'liquid/lfm-3-1.7b:free';

function asPositiveInt(value: string | undefined, fallback: number): number {
  if (!value) return fallback;
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

function parseProvider(value: string | undefined): AIProvider {
  if (value === 'gemini') return 'gemini';
  if (value === 'openrouter') return 'openrouter';
  return 'rule';
}

export function getAIConfig(env: NodeJS.ProcessEnv = process.env): AIConfig {
  return {
    provider: parseProvider(env.AI_PROVIDER),
    geminiApiKey: env.GEMINI_API_KEY || undefined,
    geminiModel: env.GEMINI_MODEL || DEFAULT_GEMINI_MODEL,
    openRouterApiKey: env.OPENROUTER_API_KEY || undefined,
    openRouterModel: env.OPENROUTER_MODEL || DEFAULT_OPENROUTER_MODEL,
    timeoutMs: asPositiveInt(env.AI_TIMEOUT_MS, 20000),
    cacheTtlSec: asPositiveInt(env.AI_CACHE_TTL_SEC, 86400),
    promptVersion: env.AI_PROMPT_VERSION || 'vi-c-1',
  };
}

export function isGeminiEnabled(config: AIConfig = getAIConfig()): boolean {
  return config.provider === 'gemini' && Boolean(config.geminiApiKey);
}

export function isOpenRouterEnabled(config: AIConfig = getAIConfig()): boolean {
  return config.provider === 'openrouter' && Boolean(config.openRouterApiKey);
}
