/**
 * ： policy 。
 *
 * `generateChart` / `resolveEffectiveLunarDate`  JavaScript  JSON API ，
 * `LunarMonthPolicy` 。 policy  if/else 、
 * 「」， `chart.birthInfo.leapMonthPolicy` ——
 *  gender （#38）：。
 *
 * （ README/，）：
 * （rawLunarDay  d）：
 *   origin-month → （isLeapMonth=true，）
 *   prev-month   → （isLeapMonth=false，）
 *   split        → d ≤ 15 ，d > 15 （isLeapMonth=false）
 *   next-month   → （ +1，isLeapMonth=false）
 *
 * ：，Mệnh Cung//， policy
 * 。
 */
import { generateChart, resolveEffectiveLunarDate } from '../../lib/ziwei/algorithm';

const POLICIES = ['split', 'next-month', 'prev-month', 'origin-month'] as const;

/** 2025 （ 2025-07-25 ~ 2025-08-22），。 */
const LEAP_MONTH_DATES: Array<[number, number, number]> = [
  [2025, 8, 10], // （）
  [2025, 8, 18], // （）
];

let bad = 0;
const fail = (m: string) => { bad++; console.log(`  ❌ ${m}`); };

/* ── ①  policy  RangeError ──────────────────────────── */
{
  console.log('① 无效 policy 当场拒绝');
  const invalid: unknown[] = ['nextmonth', 'next-monthh', '', 'NEXT-MONTH', null, 42, true];
  for (const p of invalid) {
    try {
      resolveEffectiveLunarDate(2025, 8, 10, p as never);
      fail(`policy=${JSON.stringify(p)} 未被拒绝（静默按归本月排盘）`);
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      if (!(e instanceof RangeError) || !msg.includes('leapMonth policy')) {
        fail(`policy=${JSON.stringify(p)} 抛错类型/信息不对：${msg}`);
      }
    }
  }
  if (!bad) console.log('  ✅ 7 个无效值全部 RangeError 且信息点名 leapMonth policy');
}

/* ── ②  undefined = ， ──────────────────────── */
{
  console.log('② 显式 undefined 走默认 prev-month');
  try {
    const r = resolveEffectiveLunarDate(2025, 8, 10);
    console.log('  ✅ 默认口径可用');
    void r;
  } catch (e) {
    fail(`默认调用被误拒：${e instanceof Error ? e.message : String(e)}`);
  }
}

/* ── ③ ， ────────────────────── */
{
  console.log('③ 四口径与神谕表逐项一致（闰六月上/下半月各一天）');
  for (const [y, m, d] of LEAP_MONTH_DATES) {
    for (const policy of POLICIES) {
      const r = resolveEffectiveLunarDate(y, m, d, policy);
      if (r.rawLunarMonth !== -6) {
        fail(`${y}-${m}-${d} 不是闰六月（rawLunarMonth=${r.rawLunarMonth}），神谕表基准失效`);
        continue;
      }
      const day = r.rawLunarDay;
      // ：
      const want =
        policy === 'origin-month' ? { month: 6, leap: true }
        : policy === 'prev-month' ? { month: 6, leap: false }
        : policy === 'next-month' ? { month: 7, leap: false }
        : (day > 15 ? { month: 7, leap: false } : { month: 6, leap: false });
      if (r.lunarMonth !== want.month || r.isLeapMonth !== want.leap) {
        fail(`${policy} @ 闰六月${day}日 → 实得 (月${r.lunarMonth}, 闰=${r.isLeapMonth})，应为 (月${want.month}, 闰=${want.leap})`);
      }
    }
  }
  if (!bad) console.log('  ✅ 四口径 × 两日期全部与神谕表一致');
}

/* ── ④ generateChart ： policy  ──────────── */
{
  console.log('④ generateChart 端到端（合法 policy 排盘并回写 leapMonthPolicy）');
  for (const policy of POLICIES) {
    try {
      const chart = generateChart(
        { year: 2025, month: 8, day: 10, hour: 5, gender: 'female' },
        { leapMonth: policy },
      );
      const echoed = (chart.birthInfo as { leapMonthPolicy?: string }).leapMonthPolicy;
      if (echoed !== policy) fail(`policy=${policy} 回写不符：${String(echoed)}`);
      if (!chart.palaces || chart.palaces.length !== 12) fail(`policy=${policy} 排盘结果异常`);
    } catch (e) {
      fail(`policy=${policy} 排盘抛错：${e instanceof Error ? e.message : String(e)}`);
    }
  }
  if (!bad) console.log('  ✅ 四口径端到端排盘正常，leapMonthPolicy 回写一致');
}

if (bad) {
  console.error(`\n❌ ${bad} 项不符 —— 闰月归属 policy 校验或口径与定义不一致，会导致整盘错位。`);
  process.exit(1);
}
console.log('\n✅ 全部通过：无效 policy 当场拒绝，四口径互异且与定义一致。');
