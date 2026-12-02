import type { TarotInterpretationRequest } from './types';
import type { DrawnCard } from '../types';

function side(card: DrawnCard) { return card.reversed ? card.card.reversed : card.card.upright; }

function score(cards: DrawnCard[]) {
  let v = 0;
  for (const c of cards) {
    const base = c.card.yesNo === 'yes' ? 1 : c.card.yesNo === 'no' ? -1 : 0;
    v += c.reversed ? -base * 0.7 : base;
  }
  return v;
}

export function renderTarotRule(input: TarotInterpretationRequest): string {
  const q = input.question?.trim();
  const cards = input.cards;
  const s = score(cards);
  const verdict = s >= 1.2 ? 'khá thuận' : s <= -1.2 ? 'chưa thuận, cần thận trọng' : 'trung tính, cần thêm rõ ràng';
  const focus = cards.find((c) => /outcome|advice|focus|present|future/.test(c.positionId)) ?? cards[cards.length - 1] ?? cards[0];
  const focusSide = side(focus);
  const challenge = cards.find((c) => /challenge|obstacle|past|block/.test(c.positionId) && c !== focus) ?? cards.find((c) => c !== focus);
  const support = cards.find((c) => /advice|external|hope|conscious|future/.test(c.positionId) && c !== focus && c !== challenge) ?? cards.find((c) => c !== focus && c !== challenge);
  const names = cards.map((c) => `**${c.card.nameVi}** ${c.reversed ? '(ngược)' : '(xuôi)'}`).join(', ');

  const lines: string[] = [];
  lines.push('## Kết luận cho bạn');
  lines.push(q
    ? `Với câu hỏi "${q}", trải bài **${input.spread.nameVi}** bằng bộ **${input.deck.nameVi}** cho thấy xu hướng **${verdict}**. ${focusSide.core}`
    : `Trải bài **${input.spread.nameVi}** bằng bộ **${input.deck.nameVi}** cho thấy xu hướng **${verdict}**. ${focusSide.core}`);
  lines.push('');

  lines.push('## Diễn giải tổng quan');
  const parts: string[] = [];
  parts.push(q ? `Trong bối cảnh bạn đang hỏi về "${q}", các lá ${names} đang vẽ ra một bức tranh khá rõ.` : `Các lá ${names} đang tạo thành một mạch diễn giải liền mạch cho tình huống hiện tại của bạn.`);
  parts.push(`Ở vị trí **${focus.positionLabel}**, **${focus.card.nameVi}** ${focus.reversed ? 'ngược' : 'xuôi'} cho thấy ${focusSide.core.toLowerCase()}`);
  if (challenge) {
    const cs = side(challenge);
    parts.push(`Điểm cần nhìn kỹ đến từ **${challenge.card.nameVi}** ${challenge.reversed ? 'ngược' : 'xuôi'} ở vị trí **${challenge.positionLabel}**, gợi ý ${cs.core.toLowerCase()}`);
  }
  if (support) {
    const ss = side(support);
    parts.push(`Trong khi đó, **${support.card.nameVi}** ${support.reversed ? 'ngược' : 'xuôi'} ở vị trí **${support.positionLabel}** mở ra hướng xử lý: ${ss.advice.toLowerCase()}`);
  }
  parts.push(`Nhìn chung, điều quan trọng nhất lúc này là ${focusSide.advice.toLowerCase()}`);
  lines.push(parts.join(' '));
  lines.push('');

  lines.push('## Dấu hiệu cần để ý');
  const signs = [focusSide.signs, challenge ? side(challenge).signs : '', support ? side(support).signs : ''].filter(Boolean).filter((v, i, a) => a.indexOf(v) === i).slice(0, 3);
  for (const sgn of signs) lines.push(`- ${sgn}`);
  if (focusSide.timing) lines.push(`- Thời điểm: ${focusSide.timing}`);
  lines.push('');

  lines.push('## Gợi ý cho bạn');
  const tips = [focusSide.advice, challenge ? side(challenge).advice : '', support ? side(support).advice : ''].filter(Boolean).filter((v, i, a) => a.indexOf(v) === i).slice(0, 4);
  for (const tip of tips) lines.push(`- ${tip}`);
  lines.push('');
  lines.push('*Tarot mang tính tham khảo, nên kết hợp hoàn cảnh thực tế khi đưa ra quyết định.*');
  return lines.join('\n');
}
