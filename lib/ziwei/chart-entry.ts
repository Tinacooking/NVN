/**
 * Thái Dương ——  `generateChart` 。
 *
 * ## 
 *
 * `BirthInfo.longitude`  `types.ts` 「（Thái Dương）」，
 *  `generateChart`（`lib/ziwei/algorithm.ts`） `{ year, month, day, hour, gender }`，
 *  `longitude`。： `generateChart` ，
 * ，****。
 *
 * ## ：hour ，
 *
 * `BirthInfo.hour`  0–11 ****（0=、1=、…、11=），。
 * `generateChart` ，Thái Dương。
 *  `BirthInfo.origInput`（），。
 *
 *  `generateChart` 「」，：
 * 「」，。
 * **** `generateChart` （）。
 *
 * ## ： Web 
 *
 *  `share.ts`  `formToBirthInfo` ****，
 * `true-solar-time.ts` ，：
 *
 *   solar     = calculateTrueSolarTime( +  + )
 *   dayOffset = resolveZiweiDayOffset(solar, lateZishi)
 *        = shiftGregorianDate(, dayOffset)（dateValid ）
 *        = solar.branch
 *
 * Giờ Tý（Thái Dương 23:00–23:59） `resolveZiweiDayOffset` 
 * **Thái Dương**，—— #63 ，
 * 。：README 「23:00–23:59 
 * 」 120°、，。
 *
 *  `chart-entry.test.ts` ：，
 *  `formToBirthInfo` 、。
 *
 * ## ：utcOffsetMinutes
 *
 * `BirthInfo` 。，
 *  `clock.utcOffsetMinutes`  `opts.utcOffsetMinutes` 
 * `calculateTrueSolarTime`；（480），。
 * ：****，——
 * ， `clock-adjust.ts` 。
 */

import { generateChart, type LunarMonthPolicy } from './algorithm';
import {
  calculateTrueSolarTime,
  resolveZiweiDayOffset,
  shiftGregorianDate,
  type LateZishiRule,
} from './true-solar-time';
import type { BirthInfo, ZiweiChart } from './types';

export interface TrueSolarChartOptions {
  /**
   * Giờ Tý， `resolveZiweiDayOffset`。
   * - `next-day`（）：Thái Dương 23:00–23:59 （，）
   * - `current-day`：Giờ Tý
   * ，Tử Vi，。
   */
  lateZishi?: LateZishiRule;
  /** ， `generateChart`。 */
  leapMonth?: LunarMonthPolicy;
  /**
   * （，）， -300。
   * `clock.utcOffsetMinutes` ；（480）。
   */
  utcOffsetMinutes?: number;
}

/**
 * 。
 * `clockHour/clockMinute` ****（0–23 / 0–59），。
 */
export interface ClockBirthInput {
  year: number;
  month: number;
  day: number;
  clockHour: number;
  clockMinute: number;
  /** （，）； opts ，。 */
  utcOffsetMinutes?: number;
}

function isValidClock(hour: number, minute: number): boolean {
  return Number.isInteger(hour) && Number.isInteger(minute)
    && hour >= 0 && hour <= 23 && minute >= 0 && minute <= 59;
}

/**
 *  `BirthInfo` 。
 *
 * ：`birthInfo.origInput`（）。
 *  null —— Thái Dương，。
 */
export function extractClock(birthInfo: BirthInfo): ClockBirthInput | null {
  const oi = birthInfo.origInput;
  if (oi && isValidClock(oi.clockHour, oi.clockMinute)) {
    return {
      year: oi.year,
      month: oi.month,
      day: oi.day,
      clockHour: oi.clockHour,
      clockMinute: oi.clockMinute,
    };
  }
  return null;
}

/**
 * 「 + 」「Thái Dương BirthInfo」。
 *
 *  `BirthInfo`  `generateChart`。
 *  `formToBirthInfo` （）：
 * Thái Dương（`dayOffset`，Giờ Tý），Thái Dương。
 *
 * @param birthInfo 。`year/month/day` ****（）。
 * @param clock ； `birthInfo.origInput` 。
 * @param opts.lateZishi Giờ Tý， `next-day`（）。
 * @param opts.utcOffsetMinutes ；`clock` 。
 *
 * @throws  `clock` （ 0–23、 0–59）。
 */
export function resolveTrueSolarBirthInfo(
  birthInfo: BirthInfo,
  clock?: ClockBirthInput,
  opts: TrueSolarChartOptions = {},
): BirthInfo {
  const src = clock ?? extractClock(birthInfo);

  //  →  → ，，
  // （ true-solar-time）。
  if (!src) {
    return birthInfo;
  }
  if (!isValidClock(src.clockHour, src.clockMinute)) {
    throw new RangeError(
      `clock must be valid clock time; received ${src.clockHour}:${src.clockMinute}`,
    );
  }

  const longitude = birthInfo.longitude;
  const hasLongitude = longitude !== undefined && Number.isFinite(longitude);

  //  formToBirthInfo ：Thái Dương →  +  → 。
  const solar = calculateTrueSolarTime({
    year: src.year,
    month: src.month,
    day: src.day,
    clockHour: src.clockHour,
    clockMinute: src.clockMinute,
    longitude: hasLongitude ? longitude : undefined,
    utcOffsetMinutes: src.utcOffsetMinutes ?? opts.utcOffsetMinutes,
  });

  const dayOffset = resolveZiweiDayOffset(solar, opts.lateZishi ?? 'next-day');
  const chartDate = dayOffset !== 0 && solar.dateValid
    ? shiftGregorianDate({ year: src.year, month: src.month, day: src.day }, dayOffset)
    : { year: src.year, month: src.month, day: src.day };

  return {
    ...birthInfo,
    year: chartDate.year,
    month: chartDate.month,
    day: chartDate.day,
    hour: solar.branch,
  };
}

/**
 * Thái Dương —— 。
 *
 * @param birthInfo 。`year/month/day` （）。
 * @param clock ； `birthInfo.origInput` 。
 * @param opts.lateZishi Giờ Tý， `next-day`。
 *
 * ：
 *  -  →  `generateChart` （）。
 *  -  → Thái Dương，。
 */
export function generateTrueSolarChart(
  birthInfo: BirthInfo,
  clock?: ClockBirthInput,
  opts: TrueSolarChartOptions = {},
): ZiweiChart {
  const resolved = resolveTrueSolarBirthInfo(birthInfo, clock, opts);
  return generateChart(resolved, { leapMonth: opts.leapMonth });
}
