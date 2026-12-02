/**
 * 〈〉
 *
 * （／／）， patterns-dinggui.test.ts ：
 *  1.  —— ，
 *  2.  ——  unreachable ，；
 *                derivable 「」（）
 *  3.  —— ；
 *
 * （、），「/」：
 * Thiên LươngThiên Tướng，，。
 */
import assert from 'node:assert/strict';
import { generateChart } from '../../lib/ziwei/algorithm';
import type { ZiweiChart } from '../../lib/ziwei/types';
import {
  DING_FU_GE,
  DING_FU_JUDGEABLE,
  DING_FU_UNREACHABLE,
  detectDingFu,
} from '../../lib/ziwei/patterns-dingfu';

const chartOf = (y: number, m: number, d: number, h: number): ZiweiChart => {
  const dt = new Date(Date.UTC(y, m - 1, d));
  assert.equal(dt.getUTCMonth(), m - 1, `${y}-${m}-${d} 不是合法日期`);
  return generateChart({ year: y, month: m, day: d, hour: h, gender: 'male' });
};

// ────────────────── 、 ──────────────────

assert.equal(DING_FU_GE.length, 6, '〈定富局〉应为 6 条');
assert.deepEqual(
  DING_FU_GE.map(g => g.no),
  [1, 2, 3, 4, 5, 6],
  '序号须为 1..6',
);
assert.equal(new Set(DING_FU_GE.map(g => g.name)).size, 6, '格名不得重复');
for (const g of DING_FU_GE) {
  assert.ok(g.note.length > 0, `${g.name} 缺注文`);
}

// ： 4、 2（ disputed）
assert.equal(DING_FU_JUDGEABLE, 4, '可判定条目应为 4 条（6 - 2 无解）');
assert.equal(DING_FU_UNREACHABLE.length, 2, '安星无解的条目应为 2 条');
assert.deepEqual(
  DING_FU_UNREACHABLE.map(g => g.name).sort(),
  ['财荫夹印', '荫印拱身'].sort(),
  '无解条目清单变动须同步更新文档与几何理由',
);
for (const g of DING_FU_UNREACHABLE) {
  assert.ok(g.why && g.why.length > 20, `${g.name} 标了 unreachable 却没写几何理由`);
  assert.equal(g.fn, undefined, `${g.name} 标了 unreachable 就不该带判定函数（死代码）`);
}

// ────────────────── 、 ──────────────────

function deltas(a: string, b: string, charts: ZiweiChart[]): Set<number> {
  const out = new Set<number>();
  for (const c of charts) {
    const pa = c.palaces.find(p => p.stars.some(s => s.name === a))?.branch ?? -1;
    const pb = c.palaces.find(p => p.stars.some(s => s.name === b))?.branch ?? -1;
    if (pa < 0 || pb < 0) continue;
    out.add(((pb - pa) + 12) % 12);
  }
  return out;
}

// ， dinggui ：。
const sample: ZiweiChart[] = [];
for (let y = 1990; y <= 1993; y++) {
  for (let m = 1; m <= 12; m++) {
    for (const d of [5, 20]) {
      for (let h = 0; h < 12; h++) sample.push(chartOf(y, m, d, h));
    }
  }
}

// ：Thiên LươngThiên Tướng（delta  1）。、
// 「」。
assert.deepEqual(
  [...deltas('Thiên Tướng', 'Thiên Lương', sample)].sort((x, y) => x - y),
  [1],
  'Thiên Lương相对Thiên Tướng的宫距应恒为 1（Thiên Lương恒居Thiên Tướng下一宫）——若失败，财荫夹印/荫印拱身需重新评估',
);

// ：Vũ KhúcThiên Tướng——Vũ KhúcThiên Tướng，
// 「」（Vũ Khúc）Mệnh CungĐiền Trạch Cung。
const wuXiang = [...deltas('Vũ Khúc', 'Thiên Tướng', sample)];
assert.ok(
  wuXiang.every(d => d % 2 === 0),
  `Vũ KhúcThiên Tướng宫距应恒为偶数，实测出现奇数：${wuXiang.filter(d => d % 2 !== 0).join('、')}`,
);
assert.ok(
  !wuXiang.includes(1) && !wuXiang.includes(11),
  'Vũ Khúc永不与Thiên Tướng邻——财荫夹印因此无解',
);

// ：Thái DươngVũ Khúc（delta  1）——
// （Thái Âm、Thái Dương）；「」。
assert.deepEqual(
  [...deltas('Vũ Khúc', 'Thái Dương', sample)].sort((x, y) => x - y),
  [1],
  'Thái Dương相对Vũ Khúc的宫距应恒为 1（Thái Dương恒居Vũ Khúc后一宫）——日月夹财形态唯一性的根据',
);

// ：Lộc TồnThiên Mã——（、）。
// ：（Thiên Mã， {...} Lộc Tồn
// {} ），。
// Lộc TồnThiên Mã（ {0,1,4,7,9}），
//  {0,1}——。
assert.ok(
  !deltas('Thiên Mã', 'Lộc Tồn', sample).has(11),
  'Lộc Tồn不应出现在Thiên Mã前一宫——若出现，财禄夹马「禄在前」读法需重估',
);

// ：，
{
  const pos = (c: ZiweiChart, n: string) =>
    c.palaces.find(p => p.stars.some(s => s.name === n))?.branch ?? -1;
  let coFang = 0;
  for (const c of sample) {
    const tz = c.palaces.find(p => p.name === '田宅')?.branch ?? -1;
    if (tz < 0) continue;
    const fang = [tz, (tz + 4) % 12, (tz + 8) % 12, (tz + 6) % 12];
    if (fang.includes(pos(c, 'Thiên Lương')) && fang.includes(pos(c, 'Thiên Tướng'))) coFang++;
  }
  assert.equal(coFang, 0, 'Thiên LươngThiên Tướng不应同入田宅三方四正——荫印拱身「拱冲」读法无解的实测复证');
}

// ────────────────── 、： ──────────────────

/**
 * ， `_probe/verify_dingfu.ts`  12,900 （）。
 * ，，。
 */
const GOLDEN: Array<[number, number, number, number, string]> = [
  [1990, 1, 5, 0, '日月夹财'],
  [1993, 1, 25, 3, '财禄夹马'],
  [1990, 1, 15, 9, '日月照璧'],
  [1990, 2, 11, 8, '金灿光辉'],
];

assert.deepEqual(
  GOLDEN.map(g => g[4]).sort(),
  DING_FU_GE.filter(g => g.fn).map(g => g.name).sort(),
  '黄金正例表与可实现条目清单不一致——新增条目须补正例',
);

for (const [y, m, d, h, name] of GOLDEN) {
  const hits = detectDingFu(chartOf(y, m, d, h));
  assert.ok(
    hits.some(x => x.name === name),
    `${y}-${m}-${d} 时${h} 应命中「${name}」，实际命中：${hits.map(x => x.name).join('、') || '无'}`,
  );
}

// ：。12,900  0.048 /、 95.2%、
//  2.68%（，Tài Bạch Cung）。。
const RATE_SAMPLE: ZiweiChart[] = [];
for (let y = 1990; y <= 1993; y++) {
  for (let m = 1; m <= 12; m++) {
    for (const d of [1, 10, 20]) {
      for (const h of [0, 6]) RATE_SAMPLE.push(chartOf(y, m, d, h));
    }
  }
}
const counts = new Map<string, number>();
let total = 0;
for (const c of RATE_SAMPLE) {
  const hits = detectDingFu(c);
  total += hits.length;
  for (const h of hits) counts.set(h.name, (counts.get(h.name) ?? 0) + 1);
}
const avg = total / RATE_SAMPLE.length;
assert.ok(
  avg > 0.01 && avg < 0.12,
  `〈定富局〉平均命中 ${avg.toFixed(3)} 个/盘，超出 0.01–0.12 的预期区间`,
);
for (const [name, v] of counts) {
  const rate = v / RATE_SAMPLE.length;
  assert.ok(
    rate < 0.08,
    `「${name}」触发率 ${(rate * 100).toFixed(1)}% 超过 8% 上限——疑似放宽`,
  );
}

console.log(
  `patterns-dingfu: 6 条（可实现 4 / 无解 2），实测平均 ${avg.toFixed(2)} 个/盘，` +
  `单条最高 ${(Math.max(...counts.values()) / RATE_SAMPLE.length * 100).toFixed(1)}%`,
);
