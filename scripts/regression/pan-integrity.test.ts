/**
 *  —  (2026-05-15)
 *
 * : "Thiên CơThiên LươngTài Bạch CungPhu Thê Cung"。
 * :  100% ,  AI context 。
 *  (algorithm.ts / school-patches),
 * "Tử Vi",  CI  push 。
 *
 * : npx tsx scripts/regression/pan-integrity.test.ts
 *  exit 1 → CI 
 *
 *  vitest,  tsx +  ( test-school-patches.ts)
 */
import { generateChart } from '../../lib/ziwei/algorithm';
import type { BirthInfo, ZiweiChart } from '../../lib/ziwei/types';

const BR = ['子','丑','寅','卯','辰','巳','午','未','申','酉','戌','亥'];
const PALACE_12 = ['Mệnh Cung','兄弟','夫妻','子女','财帛','疾厄','迁移','仆役','官禄','田宅','福德','父母'];

let failures = 0;
const fail = (msg: string) => { console.error(`  ✗ ${msg}`); failures++; };
const ok = (msg: string) => console.log(`  ✓ ${msg}`);

// ── : ///,  ──
const samples: BirthInfo[] = [];
for (let y = 1960; y <= 2010; y += 7)
  for (let m = 1; m <= 12; m += 3)
    for (let d = 5; d <= 26; d += 10)
      for (let h = 0; h < 12; h += 3)
        for (const g of ['male','female'] as const)
          samples.push({ year: y, month: m, day: d, hour: h, gender: g });

console.log(`\n排盘完整性回归 — ${samples.length} 个采样命盘\n`);

let jiliangCount = 0;
let ziFuOppCount = 0;

for (const bi of samples) {
  let chart: ZiweiChart;
  try { chart = generateChart(bi); }
  catch (e) { fail(`generateChart 抛错 @ ${JSON.stringify(bi)}: ${(e as Error).message}`); continue; }

  const tag = `${bi.year}-${bi.month}-${bi.day} h${bi.hour} ${bi.gender}`;

  //  1:  12 
  if (chart.palaces.length !== 12) { fail(`${tag}: 宫数 ${chart.palaces.length} ≠ 12`); continue; }

  //  2: 12 (Mệnh Cung//.../)
  const names = chart.palaces.map(p => p.name).sort();
  const expect = [...PALACE_12].sort();
  if (JSON.stringify(names) !== JSON.stringify(expect)) {
    fail(`${tag}: 宫名集合不对 = ${names.join(',')}`); continue;
  }

  //  3: 12  0-11 
  const branches = chart.palaces.map(p => p.branch).sort((a,b)=>a-b);
  if (JSON.stringify(branches) !== JSON.stringify([0,1,2,3,4,5,6,7,8,9,10,11])) {
    fail(`${tag}: 地支不是 0-11 全覆盖 = ${branches.join(',')}`); continue;
  }

  //  4: Mệnh Cung + isMingGong 
  const mingByName = chart.palaces.filter(p => p.name === 'Mệnh Cung');
  if (mingByName.length !== 1) { fail(`${tag}: Mệnh Cung数量 ${mingByName.length}`); continue; }

  //  5:  — Mệnh Cung,  k  = (Mệnh Cung - k + 12) % 12
  const mingBranch = mingByName[0].branch;
  for (let k = 0; k < 12; k++) {
    const expectBranch = ((mingBranch - k) % 12 + 12) % 12;
    const pName = PALACE_12[k];
    const p = chart.palaces.find(x => x.name === pName)!;
    if (p.branch !== expectBranch) {
      fail(`${tag}: ${pName} 应在 ${BR[expectBranch]} 实际 ${BR[p.branch]}（逆时针排布坏）`);
      break;
    }
  }

  //  6:    
  const jl = chart.palaces.find(p => {
    const ms = p.stars.filter(s => s.type === 'major').map(s => s.name);
    return ms.includes('Thiên Cơ') && ms.includes('Thiên Lương');
  });
  if (jl) {
    jiliangCount++;
    if (jl.branch !== 4 && jl.branch !== 10) {
      fail(`${tag}: 机梁同宫出现在 ${BR[jl.branch]}(只能辰/戌)`);
    }
  }

  //  7: Tử Vi  Thiên Phủ  — , 
  //   Tử Vi + Thiên Phủ ""(Tử Vi+Thiên Phủ  ≡ 4 mod 12 ,
  //   : Thiên Phủ = (4 - Tử Vi + 12*N) →   (2)/(8) ,
  //   : (Tử Vibranch + Thiên Phủbranch) % 12 === 4)
  let ziB = -1, fuB = -1;
  for (const p of chart.palaces) for (const s of p.stars) {
    if (s.name === 'Tử Vi') ziB = p.branch;
    if (s.name === 'Thiên Phủ') fuB = p.branch;
  }
  if (ziB >= 0 && fuB >= 0) {
    ziFuOppCount++;
    if ((ziB + fuB) % 12 !== 4) {
      fail(`${tag}: 紫府对称铁律破 紫=${BR[ziB]} 府=${BR[fuB]} (和%12 应=4)`);
    }
  }
}

console.log(`\n采样统计: 机梁同宫盘 ${jiliangCount} 个(均验证辰/戌), 紫府盘 ${ziFuOppCount} 个(均验证对称)`);

if (failures === 0) {
  console.log(`\n✅ 排盘完整性回归全过 (${samples.length} 盘 × 7 条Tử Vi铁律)\n`);
  process.exit(0);
} else {
  console.error(`\n❌ 排盘完整性回归 ${failures} 处失败 — 排盘核心被改坏, 禁止上线\n`);
  process.exit(1);
}
