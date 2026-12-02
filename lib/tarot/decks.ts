import type { TarotDeck } from './types';

export const TAROT_DECKS: TarotDeck[] = [
  {
    id: 'rider-waite',
    nameVi: 'Rider-Waite',
    nameEn: 'Rider-Waite-Smith',
    descriptionVi: 'Bộ bài cổ điển, biểu tượng rõ ràng, dễ đọc cho người mới và chuyên sâu.',
    coverPath: '/tarot/decks/rider-waite/back-cover.jpg',
    backPath: '/tarot/decks/rider-waite/back.jpg',
    cardPath: (index) => `/tarot/decks/rider-waite/${String(index).padStart(2, '0')}.jpg`,
  },
  {
    id: 'marseille',
    nameVi: 'Tarot de Marseille',
    nameEn: 'Tarot de Marseille',
    descriptionVi: 'Phong cách truyền thống Pháp, tối giản và cổ điển.',
    coverPath: '/tarot/decks/marseille/back-cover.jpg',
    backPath: '/tarot/decks/marseille/back.jpg',
    cardPath: (index) => `/tarot/decks/marseille/${String(index).padStart(2, '0')}.png`,
  },
  {
    id: 'sola-busca',
    nameVi: 'Sola Busca',
    nameEn: 'Sola Busca',
    descriptionVi: 'Bộ bài lịch sử Ý thế kỷ 15, giàu tính biểu tượng và kể chuyện.',
    coverPath: '/tarot/decks/sola-busca/back-cover.jpg',
    backPath: '/tarot/decks/sola-busca/back.jpg',
    cardPath: (index) => `/tarot/decks/sola-busca/${String(index).padStart(2, '0')}.jpg`,
  },
  {
    id: 'visconti-sforza',
    nameVi: 'Visconti-Sforza',
    nameEn: 'Visconti-Sforza',
    descriptionVi: 'Một trong những bộ tarot cổ nhất còn tồn tại, phong cách cung đình Milan.',
    coverPath: '/tarot/decks/visconti-sforza/back-cover.jpg',
    backPath: '/tarot/decks/visconti-sforza/back.jpg',
    cardPath: (index) => `/tarot/decks/visconti-sforza/${String(index).padStart(2, '0')}.jpg`,
  },
];

export const TAROT_DECK_BY_ID = Object.fromEntries(TAROT_DECKS.map((d) => [d.id, d])) as Record<string, TarotDeck>;
