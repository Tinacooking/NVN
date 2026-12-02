/**
 *  —— 。
 *
 * ：（2026-08-13）「19861992，？」
 * 「」：lib/ziwei/true-solar-time.ts 「 +  + 」，
 * ，。
 *
 * ： 1 ， 2  ——
 * ，Mệnh Cung//。（ 17 ）。
 *
 * ──  ───────────────────────────────────────────────
 * ****（XLS_CN ），。
 * 「」，，。
 *
 *  IANA tzdata（Asia/Shanghai）（2026-08-24， Node ICU ）：
 *   · 1986/1987/1989/1990/1991 ****；
 *   ·  IANA「」 1  —— ：
 *     IANA  02:00 ，；
 *   · **1988 **： 4/10，IANA 4/17（）。。
 *   · 1979 ：IANA  Asia/Shanghai 
 *     （），。。
 *
 * ── 、 1  ─────────────────────────────
 * （，
 *  1 ）。：
 *   **、。**
 * ，。，。
 * 2026-09-30 ：「 1 ， 07:30」 ——
 *   ****、，（components/heming/HemingStepForm.tsx）。
 */

/**  XLS_CN，：[, , , , ]，****。 */
const XLS_CN: readonly (readonly [number, number, number, number, number])[] = [
  [1935, 5, 1, 9, 30], [1936, 5, 1, 9, 30], [1937, 5, 1, 9, 30], [1938, 5, 1, 9, 30],
  [1939, 5, 1, 9, 30], [1940, 5, 1, 9, 30], [1941, 5, 1, 9, 30], [1942, 5, 1, 9, 30],
  [1943, 5, 1, 9, 30], [1944, 5, 1, 9, 30], [1945, 5, 1, 9, 30], [1946, 5, 1, 9, 30],
  [1947, 5, 1, 9, 30], [1948, 5, 1, 9, 30], [1949, 5, 1, 9, 30], [1950, 5, 1, 9, 30],
  [1951, 5, 1, 9, 30], [1952, 3, 1, 10, 31], [1953, 4, 1, 10, 31], [1954, 4, 1, 10, 31],
  [1955, 5, 1, 9, 30], [1956, 5, 1, 9, 30], [1957, 4, 1, 9, 30], [1958, 4, 1, 9, 30],
  [1959, 4, 1, 9, 30], [1960, 6, 1, 9, 30], [1961, 6, 1, 9, 30], [1974, 4, 1, 10, 31],
  [1975, 4, 1, 10, 31], [1979, 7, 1, 9, 30], [1986, 5, 4, 9, 14], [1987, 4, 12, 9, 13],
  [1988, 4, 10, 9, 11], [1989, 4, 16, 9, 17], [1990, 4, 15, 9, 16], [1991, 4, 14, 9, 15],
] as const;

/**
 * 。
 *
 * ★ （）：****，。
 *   ：
 *     if (month > m1 && month < m2) return true;
 *     if (month == m1) { if (day >= d1) return true; }
 *     else if (month == m2) { if (day <= d2) return true; }
 *    `else if` ——  month == m1  day < d1  m2 ，，「」。
 */
export function isChinaDST(year: number, month: number, day: number): boolean {
  for (const [y, m1, d1, m2, d2] of XLS_CN) {
    if (year !== y) continue;
    if (month > m1 && month < m2) return true;
    if (month === m1) {
      if (day >= d1) return true;
    } else if (month === m2) {
      if (day <= d2) return true;
    }
  }
  return false;
}

/** （，）。 */
export function isChinaDSTYear(year: number): boolean {
  return XLS_CN.some(([y]) => y === year);
}

/** （）。 null。 */
export function chinaDSTRange(year: number): { start: string; end: string } | null {
  const hit = XLS_CN.find(([y]) => y === year);
  if (!hit) return null;
  const [, m1, d1, m2, d2] = hit;
  return { start: `${m1} 月 ${d1} 日`, end: `${m2} 月 ${d2} 日` };
}

/** （，；）。 null。 */
export function chinaDSTSpan(year: number): { startMonth: number; startDay: number; endMonth: number; endDay: number } | null {
  const hit = XLS_CN.find(([y]) => y === year);
  if (!hit) return null;
  const [, startMonth, startDay, endMonth, endDay] = hit;
  return { startMonth, startDay, endMonth, endDay };
}

/** （），。 */
export function chinaDSTYears(): number[] {
  return XLS_CN.map(([y]) => y);
}
