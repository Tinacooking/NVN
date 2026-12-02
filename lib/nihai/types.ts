/**
 *   /  /  — 
 */

/**  */
export type SanJiCategory = 'tianji' | 'diji' | 'renji';

/** / */
export interface NiModule {
  id: string;
  category: SanJiCategory;
  /**  */
  name: string;
  /**  */
  nameEn: string;
  /**  */
  subtitle: string;
  /**  */
  description: string;
  /** （） */
  details: string[];
  /**  */
  school?: string;
  /**  */
  lessons?: string;
  /**  */
  references: string[];
  /** / */
  keywords: string[];
  /**  */
  icon: string;
  /**  */
  status: 'active' | 'preview' | 'coming';
  /**  */
  order: number;
  /**  slug */
  slug: string;
  /**  */
  chapters: NiChapter[];
}

/**  */
export interface NiChapter {
  id: string;
  title: string;
  subtitle?: string;
  description: string;
  /**  */
  keyPoints: string[];
  /**  */
  quotes?: string[];
  /**  */
  order: number;
}

/**  */
export interface Hexagram {
  number: number;
  name: string;
  /**  「」 */
  composition: string;
  /**  */
  upper: string;
  /**  */
  lower: string;
  /**  */
  meaning: string;
  /**  */
  niInterpretation: string;
  /**  */
  divination: string;
}

/**  */
export interface FengShuiEntry {
  id: string;
  title: string;
  category: 'yangzhai' | 'yinzhai' | 'theory';
  description: string;
  keyPoints: string[];
}

/**  */
export interface MedicalEntry {
  id: string;
  moduleId: string;
  title: string;
  description: string;
  keyPoints: string[];
  relatedHerbs?: string[];
  relatedAcupoints?: string[];
}

/**  */
export interface AcuExperience {
  id: number;
  /** / */
  condition: string;
  /**  */
  acupoints: string;
  /**  */
  category: string;
  /**  */
  note?: string;
}

/**  */
export interface TransNeedling {
  id: number;
  /** ：AB */
  combo: string;
  /**  */
  indication: string;
  /**  */
  supporting?: string;
  /**  */
  source: string;
}

/**  */
export interface HantangFormula {
  id: number;
  /** （「」、「」） */
  name: string;
  /**  */
  indication: string;
  /** （） */
  theory?: string;
  /** （） */
  ingredients?: string;
}

/**  */
export interface ClassicFormula {
  id: string;
  /**  */
  name: string;
  /**  */
  source: string;
  /**  */
  composition: string;
  /**  */
  indication: string;
  /**  */
  niUsage?: string;
}

/**  */
export interface TianjiEpisode {
  /** DVD 1-24 */
  dvd: number;
  /**  */
  firstHalf: string;
  /**  */
  secondHalf: string;
  /**  */
  highlights: string[];
}
