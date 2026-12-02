import { TAROT_CARDS } from './cards';
import { TAROT_SPREAD_BY_ID } from './spreads';
import type { DrawnCard, TarotCard } from './types';

export function randomInt(maxExclusive: number): number {
  if (maxExclusive <= 1) return 0;
  const buf = new Uint32Array(1);
  const limit = Math.floor(0x100000000 / maxExclusive) * maxExclusive;
  while (true) {
    crypto.getRandomValues(buf);
    const v = buf[0];
    if (v < limit) return v % maxExclusive;
  }
}

export function randomBool(): boolean {
  return randomInt(2) === 1;
}

export function shuffleDeck(cards: TarotCard[] = TAROT_CARDS): TarotCard[] {
  const deck = [...cards];
  for (let i = deck.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

export function drawTarot(spreadId: string): DrawnCard[] {
  const spread = TAROT_SPREAD_BY_ID[spreadId] ?? TAROT_SPREAD_BY_ID['single'];
  const indices = Array.from({ length: TAROT_CARDS.length }, (_, i) => i);
  for (let i = indices.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [indices[i], indices[j]] = [indices[j], indices[i]];
  }
  return spread.positions.map((pos, i) => {
    const card = TAROT_CARDS[indices[i]];
    const reversed = randomBool();
    return {
      positionId: pos.id,
      positionLabel: pos.labelVi,
      positionMeaning: pos.meaningVi,
      card,
      reversed,
    };
  });
}
