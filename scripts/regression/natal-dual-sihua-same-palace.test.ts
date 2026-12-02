/**
 * ： ≠ bug。
 * （）：Tham Lang、Thái Âm、Hữu Bật、Thiên Cơ —— 。
 *  case：1988-10-08 Giờ Mùi → Mệnh Cung Thiên Cơ+Thái Âm； Tham Lang+Hữu Bật。
 */
import assert from 'node:assert/strict';
import { generateChart } from '../../lib/ziwei/algorithm';
import { SCHOOL_SIHUA_DEFAULT, SCHOOL_STAR_ID_TO_NAME } from '../../lib/ziwei/school-data';

//  = index 5 in SCHOOL_SIHUA_DEFAULT rows (row0 pad, .. = 1..10)
const wu = SCHOOL_SIHUA_DEFAULT[5];
assert.deepEqual(wu, [0, 9, 8, 18, 2], '默认戊年四化表被改动');
assert.equal(SCHOOL_STAR_ID_TO_NAME[9], 'Tham Lang');
assert.equal(SCHOOL_STAR_ID_TO_NAME[8], 'Thái Âm');
assert.equal(SCHOOL_STAR_ID_TO_NAME[18], 'Hữu Bật');
assert.equal(SCHOOL_STAR_ID_TO_NAME[2], 'Thiên Cơ');

const chart = generateChart({ year: 1988, month: 10, day: 8, hour: 7, gender: 'male' });
const byPalace = new Map<string, string[]>();
for (const p of chart.palaces) {
  const hits = p.stars.filter(s => s.siHua).map(s => `${s.name}:${s.siHua}`);
  if (hits.length) byPalace.set(p.name, hits);
}

assert.deepEqual(byPalace.get('Mệnh Cung')?.sort(), ['Thiên Cơ:忌', 'Thái Âm:权'].sort());
assert.deepEqual(byPalace.get('父母')?.sort(), ['Tham Lang:禄', 'Hữu Bật:科'].sort());
assert.equal(
  [...byPalace.values()].filter(v => v.length >= 2).length,
  2,
  '戊年此盘应有两宫各含两颗本命四化星',
);

console.log('✓ natal dual-sihua same palace (戊年·默认四化表) is valid, not a display bug');
