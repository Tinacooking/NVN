import type { DrawnCard, TarotSpread, TarotDeck } from '../types';

export interface TarotInterpretationRequest {
  question?: string;
  deck: Pick<TarotDeck, 'id' | 'nameVi' | 'nameEn'>;
  spread: Pick<TarotSpread, 'id' | 'nameVi'>;
  cards: DrawnCard[];
  lang?: 'vi';
}

export interface TarotInterpretationResult {
  text: string;
  provider: 'rule' | 'gemini' | 'openrouter';
  promptVersion: string;
  cacheHit: boolean;
}
