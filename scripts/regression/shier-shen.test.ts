/** Regression coverage for //Bác Sĩ。 */
import assert from 'node:assert/strict';
import * as React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import ChartBoard from '../../components/ChartBoard';
import PalaceCell from '../../components/PalaceCell';
import { generateChart } from '../../lib/ziwei/algorithm';
import { BRANCHES } from '../../lib/ziwei/constants';
import {
  SUI_QIAN_SHEN, JIANG_QIAN_SHEN, BOSHI_SHEN,
  suiQianShenByBranch, jiangQianShenByBranch, boshiShenByStem, jiangXingBranch,
  suiQianShenName, jiangQianShenName, boshiShenName,
} from '../../lib/ziwei/shier-shen';

// The repository preserves JSX for Next; tsx's standalone runner uses the
// classic JSX transform, which expects React as a global during SSR.
Object.assign(globalThis, { React });

// ── ：，、 ──
const suiZi = suiQianShenByBranch(0); // 
assert.equal(SUI_QIAN_SHEN[suiZi[0]], '岁建', '子年子宫应为岁建');
assert.equal(SUI_QIAN_SHEN[suiZi[1]], '晦气', '子年丑宫应为晦气');
assert.equal(SUI_QIAN_SHEN[suiZi[6]], '岁破', '岁破必在岁建对宫');
assert.equal(SUI_QIAN_SHEN[suiZi[7]], 'Long Đức', '子年未宫应为Long Đức');

// ── ：， ──
// →、→、→、→
assert.equal(jiangXingBranch(0), 0, '子年将星在子');
assert.equal(jiangXingBranch(4), 0, '辰年将星在子');
assert.equal(jiangXingBranch(8), 0, '申年将星在子');
assert.equal(jiangXingBranch(2), 6, '寅年将星在午');
assert.equal(jiangXingBranch(5), 9, '巳年将星在酉');
assert.equal(jiangXingBranch(11), 3, '亥年将星在卯');
const jiangZi = jiangQianShenByBranch(0);
assert.equal(JIANG_QIAN_SHEN[jiangZi[0]], '将星', '子年子宫应为将星');
assert.equal(JIANG_QIAN_SHEN[jiangZi[1]], '攀鞍', '子年丑宫应为攀鞍');
assert.equal(JIANG_QIAN_SHEN[jiangZi[5]], '劫煞', '子年巳宫应为劫煞');
const jiangYin = jiangQianShenByBranch(2); // ，
assert.equal(JIANG_QIAN_SHEN[jiangYin[6]], '将星', '寅年午宫应为将星');
assert.equal(JIANG_QIAN_SHEN[jiangYin[11]], '劫煞', '寅年亥宫应为劫煞');

// ── ：Bác Sĩ，Lộc Tồn，、 ──
const boshiJiaMale = boshiShenByStem(0, 'male'); // ，Lộc Tồn，
assert.equal(BOSHI_SHEN[boshiJiaMale[2]], 'Bác Sĩ', '甲年阳男寅宫应为Bác Sĩ');
assert.equal(BOSHI_SHEN[boshiJiaMale[3]], 'Lực Sĩ', '甲年阳男卯宫应为Lực Sĩ');
assert.equal(BOSHI_SHEN[boshiJiaMale[11]], 'Đại Hao', '甲年阳男亥宫应为Đại Hao（Bác Sĩ顺数第10）');
const boshiJiaFemale = boshiShenByStem(0, 'female'); // ，
assert.equal(BOSHI_SHEN[boshiJiaFemale[2]], 'Bác Sĩ', '甲年阳女寅宫应为Bác Sĩ');
assert.equal(BOSHI_SHEN[boshiJiaFemale[1]], 'Lực Sĩ', '甲年阳女丑宫应为Lực Sĩ（逆行）');
const boshiYiMale = boshiShenByStem(1, 'male'); // ，Lộc Tồn，
assert.equal(BOSHI_SHEN[boshiYiMale[3]], 'Bác Sĩ', '乙年阴男卯宫应为Bác Sĩ');
assert.equal(BOSHI_SHEN[boshiYiMale[2]], 'Lực Sĩ', '乙年阴男寅宫应为Lực Sĩ（逆行）');

// ── ：，Bác Sĩ、、 ──
// 1990-05-15 Giờ Ngọ：（=6，=6），。
const chart = generateChart({ year: 1990, month: 5, day: 15, hour: 6, gender: 'male', longitude: 120 });
assert.equal(chart.lunarInfo.yearBranch, 6, '1990 年应为午年');
assert.equal(chart.lunarInfo.yearStem, 6, '1990 年应为庚年');

const suiNames = new Set<string>();
const jiangNames = new Set<string>();
const boshiNames = new Set<string>();
for (const palace of chart.palaces) {
  const shierShen = {
    boshi: boshiShenName(chart.lunarInfo.yearStem, chart.birthInfo.gender, palace.branch),
    jiangQian: jiangQianShenName(chart.lunarInfo.yearBranch, palace.branch),
    suiQian: suiQianShenName(chart.lunarInfo.yearBranch, palace.branch),
  };
  const html = renderToStaticMarkup(React.createElement(PalaceCell, { palace, shierShen }));
  assert.match(html, new RegExp(
    `data-shier-shen="boshi"[^>]*>${shierShen.boshi}</span>` +
    `<span data-shier-shen="jiangQian">${shierShen.jiangQian}</span>` +
    `<span data-shier-shen="suiQian">${shierShen.suiQian}</span>`,
  ), `${BRANCHES[palace.branch]}宫应按Bác Sĩ、将前、岁前竖排渲染`);
  suiNames.add(shierShen.suiQian);
  jiangNames.add(shierShen.jiangQian);
  boshiNames.add(shierShen.boshi);
}
assert.equal(suiNames.size, 12, '岁前十二神在十二宫不得重复');
assert.equal(jiangNames.size, 12, '将前十二神在十二宫不得重复');
assert.equal(boshiNames.size, 12, 'Bác Sĩ十二神在十二宫不得重复');

const palaceAt = (branch: number) => chart.palaces.find((p) => p.branch === branch)!;
assert.equal(suiQianShenName(chart.lunarInfo.yearBranch, 6), '岁建', '午年午宫应为岁建');
assert.equal(suiQianShenName(chart.lunarInfo.yearBranch, 0), '岁破', '午年子宫（对宫）应为岁破');
assert.equal(jiangQianShenName(chart.lunarInfo.yearBranch, 6), '将星', '午年（寅午戌）将星在午');
assert.equal(boshiShenName(chart.lunarInfo.yearStem, 'male', 8), 'Bác Sĩ', '庚年Lộc Tồn在申，阳男申宫应为Bác Sĩ');
assert.equal(boshiShenName(chart.lunarInfo.yearStem, 'male', 9), 'Lực Sĩ', '庚年阳男顺行，酉宫应为Lực Sĩ');
assert.equal(boshiShenName(chart.lunarInfo.yearStem, 'male', 6), 'Phục Binh', '庚年阳男午宫应为Phục Binh');

// ChartBoard  PalaceCell， Palace 。
const boardHtml = renderToStaticMarkup(React.createElement(ChartBoard, { chart }));
assert.match(boardHtml, /data-shier-shen="boshi"[^>]*>Phục Binh<\/span><span data-shier-shen="jiangQian">将星<\/span><span data-shier-shen="suiQian">岁建<\/span>/,
  'ChartBoard 应在午宫依次渲染Phục Binh、将星、岁建');

// ：1991-05-15 Giờ Ngọ，（=7，=7），Lộc Tồn。
const chartF = generateChart({ year: 1991, month: 5, day: 15, hour: 6, gender: 'female', longitude: 120 });
assert.equal(chartF.lunarInfo.yearStem, 7, '1991 年应为辛年');
const palaceF = chartF.palaces.find((p) => p.branch === 9)!;
const shierShenF = {
  boshi: boshiShenName(chartF.lunarInfo.yearStem, chartF.birthInfo.gender, 9),
  jiangQian: jiangQianShenName(chartF.lunarInfo.yearBranch, 9),
  suiQian: suiQianShenName(chartF.lunarInfo.yearBranch, 9),
};
assert.equal(shierShenF.boshi, 'Bác Sĩ', '辛年Lộc Tồn在酉，阴女酉宫应为Bác Sĩ');
assert.equal(boshiShenName(chartF.lunarInfo.yearStem, 'female', 10), 'Lực Sĩ', '辛年阴女顺行，戌宫应为Lực Sĩ');
assert.equal(suiQianShenName(chartF.lunarInfo.yearBranch, 7), '岁建', '未年未宫应为岁建');
const htmlF = renderToStaticMarkup(React.createElement(PalaceCell, { palace: palaceF, shierShen: shierShenF }));
assert.match(htmlF, /data-shier-shen="boshi"[^>]*>Bác Sĩ<\/span>/, '阴女命盘酉宫应渲染Bác Sĩ');

console.log('✓ 岁前/将前/Bác Sĩ十二神公式单元 + 展示层渲染回归通过');
