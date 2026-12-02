import type { TarotSpread } from './types';

export const TAROT_SPREADS: TarotSpread[] = [
  {
    id: 'single',
    nameVi: '1 lá',
    descriptionVi: 'Thông điệp nhanh cho một câu hỏi rõ ràng.',
    cardCount: 1,
    positions: [
      { id: 'focus', labelVi: 'Thông điệp chính', meaningVi: 'Năng lượng cốt lõi hoặc lời khuyên chính cho câu hỏi của bạn.' },
    ],
  },
  {
    id: 'three-card',
    nameVi: '3 lá',
    descriptionVi: 'Nhìn dòng chảy Quá khứ - Hiện tại - Tương lai.',
    cardCount: 3,
    positions: [
      { id: 'past', labelVi: 'Quá khứ', meaningVi: 'Nền tảng, ảnh hưởng hoặc bài học đã qua.' },
      { id: 'present', labelVi: 'Hiện tại', meaningVi: 'Trạng thái hiện tại và trọng tâm bạn đang đối mặt.' },
      { id: 'future', labelVi: 'Tương lai', meaningVi: 'Xu hướng có khả năng xảy ra nếu bạn tiếp tục theo nhịp hiện tại.' },
    ],
  },
  {
    id: 'celtic-cross',
    nameVi: 'Celtic Cross',
    descriptionVi: 'Trải bài 10 lá để nhìn sâu bối cảnh, thách thức và hướng đi.',
    cardCount: 10,
    positions: [
      { id: 'present', labelVi: 'Hiện tại', meaningVi: 'Tình huống trung tâm hiện nay.' },
      { id: 'challenge', labelVi: 'Thách thức', meaningVi: 'Trở ngại hoặc lực cản trực tiếp.' },
      { id: 'root', labelVi: 'Gốc rễ', meaningVi: 'Nền tảng sâu hoặc nguyên nhân gốc.' },
      { id: 'past', labelVi: 'Quá khứ gần', meaningVi: 'Điều vừa qua đang ảnh hưởng đến hiện tại.' },
      { id: 'potential', labelVi: 'Tiềm năng', meaningVi: 'Kết quả tốt nhất có thể hướng tới hoặc điều bạn nhận thức được.' },
      { id: 'near-future', labelVi: 'Tương lai gần', meaningVi: 'Diễn biến sắp tới.' },
      { id: 'self', labelVi: 'Bản thân', meaningVi: 'Thái độ, vị thế hoặc cách bạn đang tiếp cận.' },
      { id: 'environment', labelVi: 'Môi trường', meaningVi: 'Người khác, hoàn cảnh hoặc ảnh hưởng bên ngoài.' },
      { id: 'hopes-fears', labelVi: 'Hy vọng/Nỗi sợ', meaningVi: 'Mong muốn sâu hoặc nỗi lo đang chi phối.' },
      { id: 'outcome', labelVi: 'Kết quả', meaningVi: 'Xu hướng kết quả nếu tiếp tục quỹ đạo hiện tại.' },
    ],
  },
  {
    id: 'horseshoe',
    nameVi: 'Horseshoe',
    descriptionVi: 'Trải bài 7 lá cho quyết định và hướng hành động.',
    cardCount: 7,
    positions: [
      { id: 'past', labelVi: 'Quá khứ', meaningVi: 'Ảnh hưởng đã qua.' },
      { id: 'present', labelVi: 'Hiện tại', meaningVi: 'Tình hình hiện tại.' },
      { id: 'hidden', labelVi: 'Yếu tố ẩn', meaningVi: 'Điều chưa rõ hoặc đang âm thầm tác động.' },
      { id: 'obstacle', labelVi: 'Trở ngại', meaningVi: 'Khó khăn cần vượt qua.' },
      { id: 'others', labelVi: 'Môi trường', meaningVi: 'Người khác/hoàn cảnh xung quanh.' },
      { id: 'advice', labelVi: 'Lời khuyên', meaningVi: 'Hành động nên ưu tiên.' },
      { id: 'outcome', labelVi: 'Kết quả', meaningVi: 'Xu hướng nếu làm theo lời khuyên.' },
    ],
  },
];

export const TAROT_SPREAD_BY_ID = Object.fromEntries(TAROT_SPREADS.map((s) => [s.id, s])) as Record<string, TarotSpread>;
