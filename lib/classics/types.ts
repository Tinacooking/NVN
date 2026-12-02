/**
 *  — 
 *
 * ： JSON （）
 * Next.js ， DB 
 */

export interface Paragraph {
  /**  id（） */
  id: string;
  /** （） */
  idx: number;
  /** （） */
  text: string;
  /** （，） */
  translation?: string;
  /** （，） */
  niNote?: string;
}

export interface Chapter {
  /** （""、""）*/
  title: string;
  /** /（）*/
  subtitle?: string;
  paragraphs: Paragraph[];
}

export interface Book {
  /**  */
  title: string;
  /**  slug（URL ， 'guisuifu'）*/
  slug: string;
  /**  */
  dynasty: string;
  /** （""）*/
  author: string;
  /**  */
  intro: string;
  /** （）*/
  wordCount: number;
  chapters: Chapter[];
}

export interface SearchHit {
  bookSlug: string;
  bookTitle: string;
  chapterTitle: string;
  paragraphId: string;
  /** （ <mark> ） */
  snippet: string;
  /**  */
  text: string;
}
