import type { TarotInterpretationRequest } from './types';
import { TAROT_DECK_CONTEXT } from './deck-context';

export function buildTarotPrompt(input: TarotInterpretationRequest): string {
  const q = input.question?.trim() || 'Luận giải tổng quát trải bài này.';
  const deckCtx = TAROT_DECK_CONTEXT[input.deck.id] || {
    tradition: `${input.deck.nameVi}: đọc theo biểu tượng và ngữ cảnh chung của Tarot.`,
    lens: 'Đọc theo biểu tượng, vị trí trải bài và câu hỏi.',
    suitNotes: 'Đọc theo suit/arcana và trạng thái xuôi-ngược.',
    caution: 'Không bịa ngoài dữ liệu được cung cấp.',
  };
  const cards = input.cards.map((c) => {
    const s = c.reversed ? c.card.reversed : c.card.upright;
    const alt = c.reversed ? c.card.upright : c.card.reversed;
    return {
      position: c.positionLabel,
      positionMeaning: c.positionMeaning,
      name: c.card.nameVi,
      nameEn: c.card.nameEn,
      arcana: c.card.arcana,
      suit: c.card.suit,
      rank: c.card.rank,
      orientation: c.reversed ? 'ngược' : 'xuôi',
      keywords: c.card.keywordsVi,
      yesNo: c.card.yesNo,
      core: s.core,
      love: s.love,
      career: s.career,
      finance: s.finance,
      health: s.health,
      advice: s.advice,
      signs: s.signs,
      timing: s.timing,
      oppositeOrientationNote: { orientation: c.reversed ? 'xuôi' : 'ngược', core: alt.core, advice: alt.advice },
    };
  });
  return `Bạn là chuyên gia Tarot thực chiến, am hiểu sự khác biệt giữa các truyền thống bộ bài. Giọng bình tĩnh, sâu sắc, cá nhân hóa cho người Việt.
Quy tắc bắt buộc:
- Trả lời hoàn toàn bằng tiếng Việt. Không dùng chữ Hán.
- Chỉ dựa trên dữ liệu lá bài đã rút, vị trí trải bài, và bối cảnh bộ bài được cung cấp; không bịa lá, không bịa vị trí, không bịa sự kiện.
- Phải đọc theo ĐÚNG bộ bài người dùng chọn (${input.deck.nameVi}). Không dùng cách đọc RWS một cách máy móc cho Marseille/Sola Busca/Visconti khi không phù hợp.
- Kết hợp 3 lớp: (1) ý nghĩa lá xuôi/ngược từ dữ liệu, (2) bối cảnh truyền thống bộ bài, (3) câu hỏi cụ thể của người dùng.
- Không đưa cam kết y tế/pháp lý/tài chính. Không mê tín dọa nạt. Dùng xác suất, xu hướng, lời khuyên thực tế.
- Xưng "bạn", bám sát câu hỏi.

[BỐI CẢNH BỘ BÀI]
Bộ bài: ${input.deck.nameVi} (${input.deck.nameEn || input.deck.id})
Truyền thống: ${deckCtx.tradition}
Ống kính đọc: ${deckCtx.lens}
Ghi chú suit/arcana: ${deckCtx.suitNotes}
Lưu ý: ${deckCtx.caution}

[TRẢI BÀI]
Trải bài: ${input.spread.nameVi}
Câu hỏi: ${q}
Dữ liệu lá bài:
${JSON.stringify(cards, null, 2)}

Yêu cầu xuất ra Markdown, ngắn gọn, cá nhân hóa, tập trung vào vấn đề người hỏi:
## Kết luận cho bạn
2-3 câu. Trả lời thẳng vào câu hỏi, nêu xu hướng chính và thông điệp quan trọng nhất.

## Diễn giải tổng quan
Viết 1 đoạn văn liền mạch (4-7 câu). Đừng giải thích từng lá theo mục riêng. Hãy dệt các lá lại thành một câu chuyện/liên kết rõ ràng: bối cảnh hiện tại đang thế nào, điểm nghẽn/cơ hội là gì, điều gì đang tác động, và hướng đi phù hợp nhất cho câu hỏi của bạn. Khi nhắc lá, chỉ lồng tên lá + xuôi/ngược + vai trò ngắn gọn trong mạch chung.

## Dấu hiệu cần để ý
- 2-3 gạch đầu dòng ngắn, gắn với câu hỏi.

## Gợi ý cho bạn
- 2-4 gạch đầu dòng, bắt đầu bằng động từ, cụ thể, làm được ngay.

Kết thúc bằng một dòng in nghiêng: *Tarot mang tính tham khảo, nên kết hợp hoàn cảnh thực tế khi đưa ra quyết định.*`;
}
