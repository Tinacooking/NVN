/**
 * （ / ）—— ，。
 *
 * ：（ 1986–1991 ， dst-cn.ts），，
 * 。（true-solar-time.ts），。
 * 「、」，****：，
 * （、， dst-cn.ts ）。
 *
 * ： =  −（ − ）。
 *   ·  1986–1991 ： +60  →  60；
 *   · （ −4:00  −5:00 →  60）；（ 1982  +7:30、 +8:00）： −30 →  30。
 *
 * （ 0:00–23:59） null，：、、Giờ Tý，
 * ，。
 */

export interface ClockTime { clockHour: string; clockMinute: string }

/**  → （actual、std  UTC ，） */
export function clockToStandardDelta(actualOffsetMin: number, stdOffsetMin: number): number {
  return stdOffsetMin - actualOffsetMin;
}

/**  deltaMin ； / 、、， null */
export function shiftClock(t: ClockTime, deltaMin: number): ClockTime | null {
  if (t.clockHour === '' || t.clockMinute === '') return null;
  const h = Number(t.clockHour); const m = Number(t.clockMinute);
  if (!Number.isInteger(h) || !Number.isInteger(m) || h < 0 || h > 23 || m < 0 || m > 59) return null;
  if (!Number.isInteger(deltaMin) || deltaMin === 0) return null;
  const total = h * 60 + m + deltaMin;
  if (total < 0 || total >= 24 * 60) return null;
  return { clockHour: String(Math.floor(total / 60)), clockMinute: String(total % 60) };
}

/** 「HH:MM」 */
export function formatClock(t: ClockTime): string {
  return `${t.clockHour.padStart(2, '0')}:${t.clockMinute.padStart(2, '0')}`;
}
