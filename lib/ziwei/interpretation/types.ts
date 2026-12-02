import type { ZiweiChart } from '@/lib/ziwei/types';

export type InterpretationLang = 'vi' | 'zh';

export interface InterpretationRequest {
  chart: ZiweiChart;
  messages?: { role: string; content: string }[];
  question?: string;
  lang?: InterpretationLang;
  topic?: string;
}

export interface HemingRequest {
  chartA: ZiweiChart;
  chartB: ZiweiChart;
  question?: string;
  lang?: InterpretationLang;
}

export interface XiaoLiuRenRequest {
  result: {
    monthStep: number; dayStep: number; hourStep: number;
    monthPalace: any; dayPalace: any; finalPalace: any;
    inputs: [number, number, number];
    lunarLabel?: string;
  };
  question?: string;
  lang?: InterpretationLang;
}

export interface InterpretationResult {
  text: string;
  provider: 'rule' | 'gemini' | 'openrouter';
  promptVersion: string;
  cacheHit: boolean;
}

export interface LLMAdapter {
  name: 'gemini';
  isEnabled(): boolean;
  generate(input: InterpretationRequest | HemingRequest | XiaoLiuRenRequest): Promise<string>;
}
