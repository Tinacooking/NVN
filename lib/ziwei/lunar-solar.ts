/**
 *  ⇄  —— **，**。
 *
 * ★ 2026-08-05 ：
 *   1)  App ， Swift  lunar-javascript 
 *      。`POST /api/lunar-to-solar`  HTTP ，
 *       WebView 。
 *   2)  `lib/ziwei/share.ts` （）。
 *      ，，share.ts 。
 *
 * （ lunar-javascript  share.ts ，）：
 *   · ****： = -5。
 *   · ， `LunarMonth` ，。
 *
 * ⚠️ **** /  / Thái Dương /  。
 *     lib/ziwei/algorithm.ts  /api/generate，。
 */
import { Lunar, LunarMonth } from 'lunar-javascript';

export interface SolarDate {
  year: number;
  month: number;
  day: number;
}

/**  /api/generate ，（lunar ） */
export const LUNAR_YEAR_MIN = 1900;
export const LUNAR_YEAR_MAX = 2050;

function isIntInRange(value: unknown, min: number, max: number): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= min && value <= max;
}

/**
 * （29  30）。
 * （） 0。
 */
export function lunarMonthDayCount(year: number, month: number, isLeapMonth = false): number {
  if (!isIntInRange(year, LUNAR_YEAR_MIN, LUNAR_YEAR_MAX) || !isIntInRange(month, 1, 12)) return 0;
  try {
    const lunarMonth = LunarMonth.fromYm(year, isLeapMonth ? -month : month);
    const dayCount = lunarMonth?.getDayCount();
    return typeof dayCount === 'number' && Number.isInteger(dayCount) && dayCount > 0 ? dayCount : 0;
  } catch {
    return 0;
  }
}

/** （1-12）； 0 */
export function leapMonthOfLunarYear(year: number): number {
  if (!isIntInRange(year, LUNAR_YEAR_MIN, LUNAR_YEAR_MAX)) return 0;
  for (let month = 1; month <= 12; month++) {
    if (lunarMonthDayCount(year, month, true) > 0) return month;
  }
  return 0;
}

/** （、） */
export function isValidLunarDate(year: number, month: number, day: number, isLeapMonth = false): boolean {
  if (!isIntInRange(day, 1, 30)) return false;
  const dayCount = lunarMonthDayCount(year, month, isLeapMonth);
  return dayCount > 0 && day <= dayCount;
}

/**
 *  → 。（ /  / ） null，
 * ****——。
 */
export function lunarToSolar(year: number, month: number, day: number, isLeapMonth = false): SolarDate | null {
  if (!isValidLunarDate(year, month, day, isLeapMonth)) return null;
  try {
    const solar = Lunar.fromYmd(year, isLeapMonth ? -month : month, day).getSolar();
    const result = { year: solar.getYear(), month: solar.getMonth(), day: solar.getDay() };
    if (!Number.isInteger(result.year) || !Number.isInteger(result.month) || !Number.isInteger(result.day)) return null;
    return result;
  } catch {
    return null;
  }
}
