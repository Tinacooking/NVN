/**
 *  / — 
 *
 * （2026-09-01）：「……19…」。
 * ：2004=2004-02-04，2004=19:56，2:40（Giờ Sửu），
 * （），/。
 * ： lunar-javascript  getYearGanByLiChun()/getMonthGan()，「」、
 * （），。
 * ： getEightChar()（/），(index*2)。
 *
 * ：① ② ③「/」。
 */
import assert from 'node:assert/strict';
import { generateChart } from '../../lib/ziwei/algorithm';

let passed = 0;
const ok = (name: string, cond: boolean) => { assert.ok(cond, `❌ ${name}`); console.log(`  ✅ ${name}`); passed++; };
const sizhu = (y: number, mo: number, d: number, h: number) =>
  (generateChart({ year: y, month: mo, day: d, hour: h, gender: 'male' } as any) as any).lunarInfo;

// ① ：2004-02-04 Giờ Sửu(19:56) → 、
const m = sizhu(2004, 2, 4, 1);
ok('会员案例 节气四柱年柱=癸未（立春前，不是甲申）', m.fourPillars?.[0] === '癸未');
ok('会员案例 节气四柱月柱=乙丑（连带修正，不是丙寅）', m.fourPillars?.[1] === '乙丑');
ok('会员案例 非节气四柱年柱=甲申（农历正月初一口径，保持不变）', m.fourPillarsLunar?.[0] === '甲申');

// ② /：
ok('2004-02-03 Giờ Sửu（立春前一天）节气年柱=癸未', sizhu(2004, 2, 3, 1).fourPillars?.[0] === '癸未');
ok('2004-02-05 Giờ Sửu（立春后一天）节气年柱=甲申', sizhu(2004, 2, 5, 1).fourPillars?.[0] === '甲申');

// ③ 「 vs 」（）
//    =19:56（Giờ Tuất19-21）。Giờ Sửu(idx1=02)→；Giờ Hợi(idx11=22)→。
ok('2004-02-04 Giờ Sửu(立春前) → 癸未', sizhu(2004, 2, 4, 1).fourPillars?.[0] === '癸未');
ok('2004-02-04 Giờ Hợi(立春后) → 甲申', sizhu(2004, 2, 4, 11).fourPillars?.[0] === '甲申');

// ④ （，）
const c = sizhu(1990, 6, 15, 6);
ok('非节气日 1990-06-15 Giờ Ngọ 节气四柱稳定=庚午/壬午/辛亥/甲午',
   JSON.stringify(c.fourPillars) === JSON.stringify(['庚午', '壬午', '辛亥', '甲午']));

// ⑤ 、（、）
ok('日柱不受立春边界影响（会员案例=癸丑）', m.fourPillars?.[2] === '癸丑');
ok('时柱不受立春边界影响（会员案例Giờ Sửu=癸丑）', m.fourPillars?.[3] === '癸丑');

console.log(`\n[sizhu-lichun-boundary] ${passed} 项断言全部通过`);
