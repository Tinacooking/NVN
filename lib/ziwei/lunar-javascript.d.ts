declare module 'lunar-javascript' {
  class Lunar {
    /** month （ -5 = ） */
    static fromYmd(year: number, month: number, day: number): Lunar;
    getYear(): number;
    getMonth(): number;  // negative = leap month
    getDay(): number;
    getYearGan(): string;
    getYearZhi(): string;
    getMonthGan(): string;
    getMonthZhi(): string;
    getDayGan(): string;
    getDayZhi(): string;
    /** (2026-08-05 :lib/ziwei/share.ts ， as any ) */
    getSolar(): Solar;
  }

  class Solar {
    static fromYmd(year: number, month: number, day: number): Solar;
    getLunar(): Lunar;
    getYear(): number;
    getMonth(): number;
    getDay(): number;
  }

  /** (2026-06-10 : clamp ) */
  class LunarMonth {
    /** month ( -5 = ); null */
    static fromYm(year: number, month: number): LunarMonth | null;
    getDayCount(): number;
  }
}
