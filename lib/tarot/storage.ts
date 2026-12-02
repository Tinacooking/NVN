import type { DrawnCard, TarotReading } from './types';

const KEY = 'nvn.tarot.history.v1';
const MAX = 10;

export function loadTarotHistory(): TarotReading[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter(Boolean).slice(0, MAX) : [];
  } catch { return []; }
}

export function saveTarotHistory(reading: TarotReading): TarotReading[] {
  const next = [reading, ...loadTarotHistory().filter((r) => r.id !== reading.id)].slice(0, MAX);
  try { window.localStorage.setItem(KEY, JSON.stringify(next)); } catch {}
  return next;
}

export function clearTarotHistory() {
  try { window.localStorage.removeItem(KEY); } catch {}
}

export function drawnCardsToStored(cards: DrawnCard[]) {
  return cards.map((c) => ({ cardIndex: c.card.index, reversed: c.reversed, positionId: c.positionId }));
}
