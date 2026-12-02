export type TarotArcana = 'major' | 'minor';
export type TarotSuit = 'wands' | 'cups' | 'swords' | 'pentacles';
export type TarotYesNo = 'yes' | 'no' | 'maybe';

export interface TarotMeaningSide {
  core: string;
  love: string;
  career: string;
  finance: string;
  health: string;
  advice: string;
  signs: string;
  timing: string;
}

export interface TarotCard {
  id: string;
  index: number;
  arcana: TarotArcana;
  suit: TarotSuit | null;
  rank: number | string;
  nameVi: string;
  nameEn: string;
  keywordsVi: string[];
  upright: TarotMeaningSide;
  reversed: TarotMeaningSide;
  yesNo: TarotYesNo;
  topics: string[];
  promptSnippetVi: string;
  source: {
    author: string;
    version: string;
    reviewedAt: string;
    references: string[];
  };
}

export interface TarotDeck {
  id: string;
  nameVi: string;
  nameEn: string;
  descriptionVi: string;
  coverPath: string;
  backPath: string;
  cardPath: (index: number) => string;
}

export interface TarotSpreadPosition {
  id: string;
  labelVi: string;
  meaningVi: string;
}

export interface TarotSpread {
  id: string;
  nameVi: string;
  descriptionVi: string;
  cardCount: number;
  positions: TarotSpreadPosition[];
}

export interface DrawnCard {
  positionId: string;
  positionLabel: string;
  positionMeaning: string;
  card: TarotCard;
  reversed: boolean;
}

export interface TarotReading {
  id: string;
  createdAt: string;
  deckId: string;
  spreadId: string;
  question: string;
  cards: Array<{ cardIndex: number; reversed: boolean; positionId: string }>;
}
