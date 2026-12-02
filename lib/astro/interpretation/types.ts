import type { AstroChartResponse, AstroTimelineResponse } from '../types';

export interface AstroSRContext {
  srYear: number;
  fromDate?: string;
  toDate?: string;
  transitLocation?: { lat: number; lng: number; tzStr: string; city?: string; nation?: string };
}

export interface AstroInterpretationRequest {
  chart: AstroChartResponse;
  natalChart?: AstroChartResponse;
  timeline?: AstroTimelineResponse;
  srContext?: AstroSRContext;
  question?: string;
  lang?: 'vi';
}

export interface AstroInterpretationResult {
  text: string;
  provider: 'rule' | 'gemini' | 'openrouter';
  promptVersion: string;
  cacheHit: boolean;
  warning?: string;
}
