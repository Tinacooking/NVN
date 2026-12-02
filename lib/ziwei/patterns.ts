/**
 * Tử Vi（v2 ）
 *
 * ：
 * 1. ：" /  / "，
 * 2. ：、、
 * 3. ： brightness （bright=、normal=、dim=）
 * 4. ：Mệnh Cung +  +  + 
 * 5. ：Mệnh Cung
 *
 * ：
 *  - 《Tử Vi》（，）
 *  - 《Tử Vi》（，）
 *  - 《》《》《》
 *  - 《》Tử Vi
 */

import 'server-only';
import type { ZiweiChart, Palace, Star, SiHua } from './types';
import { detectDingGui } from './patterns-dinggui';
import { detectDingFu } from './patterns-dingfu';
import { detectDingPin } from './patterns-dingpin';

// ──────────────────  ──────────────────
export interface PatternCondition {
  required: string[];   // （）
  bonus?: string[];     // （）
  breaking?: string[];  // （）
}

export interface Pattern {
  name: string;
  level: 'excellent' | 'good' | 'neutral' | 'caution';
  description: string;
  palaces: string[];                 // 
  conditions?: PatternCondition;     // （v2 ）
  source?: string;                   // （v2 ）
}

// ──────────────────  ──────────────────
const SHA_NAMES = ['Kình Dương', 'Đà La', 'Hỏa Tinh', 'Linh Tinh', 'Địa Không', 'Địa Kiếp'];
const SHA_HARD = ['Kình Dương', 'Đà La', 'Hỏa Tinh', 'Linh Tinh'];   // 
const SHA_KONG = ['Địa Không', 'Địa Kiếp'];                  // 
const ZUO_YOU = ['Tả Phụ', 'Hữu Bật'];
const CHANG_QU = ['Văn Xương', 'Văn Khúc'];
const KUI_YUE = ['Thiên Khôi', 'Thiên Việt'];

// ──────────────────  ──────────────────
function getMajorStarNames(palace: Palace): string[] {
  return palace.stars.filter(s => s.type === 'major').map(s => s.name);
}
function findStar(palace: Palace, name: string): Star | undefined {
  return palace.stars.find(s => s.name === name);
}
function hasStar(palace: Palace, name: string): boolean {
  return palace.stars.some(s => s.name === name);
}
function findStarPalace(chart: ZiweiChart, name: string): Palace | undefined {
  return chart.palaces.find(p => p.stars.some(s => s.name === name));
}
function getPalaceByBranch(chart: ZiweiChart, branch: number): Palace | undefined {
  return chart.palaces.find(p => p.branch === ((branch % 12) + 12) % 12);
}
function shaCountInPalace(palace: Palace, list: string[] = SHA_HARD): number {
  return palace.stars.filter(s => list.includes(s.name)).length;
}
function hasShaInPalace(palace: Palace, list: string[] = SHA_NAMES): boolean {
  return palace.stars.some(s => list.includes(s.name));
}
function getSanFangPalaces(chart: ZiweiChart): Palace[] {
  const m = chart.mingGongBranch;
  const branches = [m, (m + 4) % 12, (m + 8) % 12, (m + 6) % 12];
  return chart.palaces.filter(p => branches.includes(p.branch));
}
function isInSanFang(chart: ZiweiChart, branch: number): boolean {
  const m = chart.mingGongBranch;
  return [m, (m + 4) % 12, (m + 8) % 12, (m + 6) % 12].includes(branch);
}
function getDuiGong(chart: ZiweiChart, branch: number): Palace | undefined {
  return getPalaceByBranch(chart, (branch + 6) % 12);
}
function getJiaPalaces(chart: ZiweiChart, branch: number): { prev?: Palace; next?: Palace } {
  return {
    prev: getPalaceByBranch(chart, (branch + 11) % 12),
    next: getPalaceByBranch(chart, (branch + 1) % 12),
  };
}
function sanFangAllStars(chart: ZiweiChart): Set<string> {
  return new Set(getSanFangPalaces(chart).flatMap(p => p.stars.map(s => s.name)));
}
function sanFangShaCount(chart: ZiweiChart, list: string[] = SHA_HARD): number {
  return getSanFangPalaces(chart).reduce((sum, p) => sum + shaCountInPalace(p, list), 0);
}
function isBright(palace: Palace, starName: string): boolean {
  const s = findStar(palace, starName);
  return s?.brightness === 'bright';
}
function isDim(palace: Palace, starName: string): boolean {
  const s = findStar(palace, starName);
  return s?.brightness === 'dim';
}
function getStarSiHua(palace: Palace, starName: string): Star['siHua'] | undefined {
  return findStar(palace, starName)?.siHua;
}
//  siHua ，—— hasStar / sanFangAllStars 「Hóa Lộc」
function palaceHasSiHua(palace: Palace, hua: SiHua): boolean {
  return palace.stars.some(s => s.siHua === hua);
}
function sanFangHasSiHua(chart: ZiweiChart, hua: SiHua): boolean {
  return getSanFangPalaces(chart).some(p => palaceHasSiHua(p, hua));
}
const BRANCH_NAMES = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];

// ──────────────────  ──────────────────

/** ：Tử Vi，Tả PhụHữu Bật（） */
function detectJunChenQingHui(chart: ZiweiChart, ming: Palace, patterns: Pattern[]) {
  if (!hasStar(ming, 'Tử Vi')) return;
  const sanFangSet = sanFangAllStars(chart);
  const hasZuo = sanFangSet.has('Tả Phụ');
  const hasYou = sanFangSet.has('Hữu Bật');
  if (!hasZuo || !hasYou) return;

  const required = ['Tử Vi入命', 'Tả PhụHữu Bật同会三方四正'];
  const bonus: string[] = [];
  const breaking: string[] = [];
  if (sanFangSet.has('Văn Xương') || sanFangSet.has('Văn Khúc')) bonus.push('再会Văn Xương或Văn Khúc');
  if (sanFangSet.has('Thiên Khôi') || sanFangSet.has('Thiên Việt')) bonus.push('魁钺贵人加照');
  if (getStarSiHua(ming, 'Tử Vi') === 'Quyền') bonus.push('Tử ViHóa Quyền');
  if (sanFangShaCount(chart, SHA_KONG) >= 2) breaking.push('Địa KhôngĐịa Kiếp双夹会照（Tử Vi忌空劫）');

  patterns.push({
    name: '君臣庆会',
    level: breaking.length ? 'good' : 'excellent',
    description: 'Tử Vi入命，Tả PhụHữu Bật同会，帝王得贤臣辅佐，主大富大贵、统御之命。一生贵人不绝，宜走政商高位、跨界领袖之途。',
    palaces: ['Mệnh Cung'],
    conditions: { required, bonus, breaking },
    source: '《Tử Vi斗数全书·君臣庆会格》',
  });
}

/** ：Tử Vi+Thiên PhủMệnh Cung（、） */
function detectZiFu(chart: ZiweiChart, ming: Palace, patterns: Pattern[]) {
  const ziwei = findStarPalace(chart, 'Tử Vi');
  const tianfu = findStarPalace(chart, 'Thiên Phủ');
  if (!ziwei || !tianfu || ziwei.branch !== tianfu.branch) return;

  const inMing = ziwei.branch === chart.mingGongBranch;
  const required = inMing
    ? ['Tử ViThiên Phủ同入Mệnh Cung']
    : ['Tử ViThiên Phủ同宫（不在Mệnh Cung，会照减力）'];
  const bonus: string[] = [];
  const breaking: string[] = [];
  const sanFangSet = sanFangAllStars(chart);
  if (sanFangSet.has('Tả Phụ') && sanFangSet.has('Hữu Bật')) bonus.push('Tả PhụHữu Bật同会');
  if (sanFangSet.has('Văn Xương') || sanFangSet.has('Văn Khúc')) bonus.push('再会昌曲');
  if (hasShaInPalace(ziwei, SHA_KONG)) breaking.push('紫府宫坐空劫（破紫府之贵气）');
  if (shaCountInPalace(ziwei, SHA_HARD) >= 2) breaking.push('紫府宫见双煞同坐');

  patterns.push({
    name: '紫府同宫',
    level: inMing && !breaking.length ? 'excellent' : 'good',
    description: inMing
      ? 'Tử ViThiên Phủ同入Mệnh Cung，帝相并临，尊贵之命。主品行端正、衣食无忧、有领导才能，宜担任要职。需要左右辅弼来配合方为完整大格。'
      : 'Tử ViThiên Phủ同宫但未坐命，主一生有贵人贵气依托，但本身不一定大富贵，需看会照吉煞而定。',
    palaces: [ziwei.name],
    conditions: { required, bonus, breaking },
    source: '《Tử Vi斗数全书·紫府同宫格》',
  });
}

/** ：Thiên Phủ、Thiên TướngMệnh Cung */
function detectFuXiangChaoYuan(chart: ZiweiChart, ming: Palace, patterns: Pattern[]) {
  const tianfu = findStarPalace(chart, 'Thiên Phủ');
  const tianxiang = findStarPalace(chart, 'Thiên Tướng');
  if (!tianfu || !tianxiang) return;
  if (!isInSanFang(chart, tianfu.branch) || !isInSanFang(chart, tianxiang.branch)) return;
  if (tianfu.branch === chart.mingGongBranch && tianxiang.branch === chart.mingGongBranch) return;
  if (tianfu.branch === tianxiang.branch) return;

  const required = ['Thiên Phủ坐命三方', 'Thiên Tướng坐命三方', '两星不同宫'];
  const bonus: string[] = [];
  const breaking: string[] = [];
  if (hasStar(ming, 'Lộc Tồn') || palaceHasSiHua(ming, 'Lộc')) bonus.push('Mệnh Cung见禄');
  if (sanFangAllStars(chart).has('Tả Phụ')) bonus.push('再会Tả Phụ');
  if (hasShaInPalace(ming, SHA_HARD)) breaking.push('Mệnh Cung坐煞星');
  if (sanFangShaCount(chart, SHA_HARD) >= 3) breaking.push('三方四正煞星过多');

  patterns.push({
    name: '府相朝垣',
    level: breaking.length ? 'good' : 'excellent',
    description: 'Thiên PhủThiên Tướng分守Mệnh Cung三方四正，文武并济、权印双辉，主一生衣食丰足、地位崇高。古书云"府相朝垣千钟食禄"，常见于政界、企业管理者。',
    palaces: [tianfu.name, tianxiang.name],
    conditions: { required, bonus, breaking },
    source: '《Tử Vi斗数全书·府相朝垣格》',
  });
}

/** ：Thái Dương+Thiên Lương+Văn Xương+Lộc TồnMệnh Cung， */
function detectYangLiangChangLu(chart: ZiweiChart, ming: Palace, patterns: Pattern[]) {
  const sanFangSet = sanFangAllStars(chart);
  if (!sanFangSet.has('Thái Dương') || !sanFangSet.has('Thiên Lương') ||
      !sanFangSet.has('Văn Xương') || !sanFangSet.has('Lộc Tồn')) return;

  const sun = findStarPalace(chart, 'Thái Dương')!;
  const liang = findStarPalace(chart, 'Thiên Lương')!;
  const required = [
    'Thái Dương会Mệnh Cung三方',
    'Thiên Lương会Mệnh Cung三方',
    'Văn Xương会Mệnh Cung三方',
    'Lộc Tồn会Mệnh Cung三方',
  ];
  const bonus: string[] = [];
  const breaking: string[] = [];
  if (isBright(sun, 'Thái Dương')) bonus.push('Thái Dương庙旺');
  if (isBright(liang, 'Thiên Lương')) bonus.push('Thiên Lương庙旺');
  if (sanFangHasSiHua(chart, 'Khoa')) bonus.push('再会Hóa Khoa');
  if (isDim(sun, 'Thái Dương')) breaking.push('Thái Dương落陷（阳梁失辉）');
  if (sanFangShaCount(chart, SHA_HARD) >= 2) breaking.push('三方煞重');

  patterns.push({
    name: '阳梁昌禄',
    level: breaking.length ? 'good' : 'excellent',
    description: 'Thái Dương、Thiên Lương、Văn Xương、Lộc Tồn四星齐会Mệnh Cung三方，号称"科举之星"，主清贵显达、考运极佳，宜走学术、文教、研究、专业认证之路，一生功名易就。',
    palaces: [sun.name, liang.name],
    conditions: { required, bonus, breaking },
    source: '《Tử Vi斗数全书·阳梁昌禄格》',
  });
}

/**  / ：Tham Lang+Hỏa Tinh  Tham Lang+Linh Tinh  */
function detectHuoTanLingTan(chart: ZiweiChart, ming: Palace, patterns: Pattern[]) {
  const tan = findStarPalace(chart, 'Tham Lang');
  if (!tan) return;
  const huo = findStarPalace(chart, 'Hỏa Tinh');
  const ling = findStarPalace(chart, 'Linh Tinh');

  for (const [shaName, shaPalace] of [['Hỏa Tinh', huo], ['Linh Tinh', ling]] as const) {
    if (!shaPalace) continue;
    const sameOrTrine =
      tan.branch === shaPalace.branch ||
      (tan.branch + 4) % 12 === shaPalace.branch ||
      (tan.branch + 8) % 12 === shaPalace.branch ||
      (tan.branch + 6) % 12 === shaPalace.branch;
    if (!sameOrTrine) continue;
    if (!isInSanFang(chart, tan.branch)) continue;

    const required = [`Tham Lang${tan.branch === shaPalace.branch ? '同宫' : '会照'}${shaName}`, 'Tham Lang会照Mệnh Cung三方'];
    const bonus: string[] = [];
    const breaking: string[] = [];
    if (isBright(tan, 'Tham Lang')) bonus.push('Tham Lang庙旺');
    if (getStarSiHua(tan, 'Tham Lang') === 'Lộc' || getStarSiHua(tan, 'Tham Lang') === 'Quyền') bonus.push('Tham LangHóa Lộc/Hóa Quyền');
    if (hasShaInPalace(tan, ['Kình Dương', 'Đà La'])) breaking.push('Tham Lang宫又见羊陀（破横发之力）');
    if (hasShaInPalace(tan, SHA_KONG)) breaking.push('Tham Lang遇空劫（财来财去）');

    patterns.push({
      name: shaName === 'Hỏa Tinh' ? '火贪格' : '铃贪格',
      level: breaking.length ? 'good' : 'excellent',
      description: `Tham Lang遇${shaName}${tan.branch === shaPalace.branch ? '同宫' : '三方会照'}，主突发横财、突如其来的机遇。古书云“Tham Lang遇火铃，必发横财”，但来得快去得也快，宜见好就收。${breaking.length ? '本盘破格条件已触发，发力打折。' : ''}`,
      palaces: [tan.name, shaPalace.name],
      conditions: { required, bonus, breaking },
      source: '《Tử Vi斗数骨髓赋》',
    });
  }
}

/** ：Vũ Khúc+Tham Lang （、）   */
function detectWuTan(chart: ZiweiChart, ming: Palace, patterns: Pattern[]) {
  const wu = findStarPalace(chart, 'Vũ Khúc');
  const tan = findStarPalace(chart, 'Tham Lang');
  if (!wu || !tan) return;
  const sameOrOppose = wu.branch === tan.branch || (wu.branch + 6) % 12 === tan.branch;
  if (!sameOrOppose) return;
  if (!isInSanFang(chart, wu.branch) && !isInSanFang(chart, tan.branch)) return;

  const required = [
    wu.branch === tan.branch ? 'Vũ KhúcTham Lang同宫（丑/未）' : 'Vũ KhúcTham Lang对宫拱照',
    '会照Mệnh Cung三方',
  ];
  const bonus: string[] = [];
  const breaking: string[] = [];
  if (sanFangAllStars(chart).has('Hỏa Tinh') || sanFangAllStars(chart).has('Linh Tinh'))
    bonus.push('再遇Hỏa Tinh/Linh Tinh（火贪/铃贪叠加）');
  if (getStarSiHua(wu, 'Vũ Khúc') === 'Lộc') bonus.push('Vũ KhúcHóa Lộc');
  if (hasShaInPalace(wu, ['Kình Dương', 'Đà La'])) breaking.push('武贪宫见羊陀');
  if (hasShaInPalace(wu, SHA_KONG)) breaking.push('武贪宫遇空劫');

  patterns.push({
    name: '武贪格',
    level: breaking.length ? 'good' : 'excellent',
    description: 'Vũ KhúcTham Lang会命，财星与桃花欲望星交辉，古书云"武贪不发少年人"——三十岁后方能厚积薄发。主中年以后大富大贵，财源由人脉、应酬、欲望管理而来，适合金融、投机、销售、娱乐业。',
    palaces: [wu.name, tan.name],
    conditions: { required, bonus, breaking },
    source: '《Tử Vi斗数骨髓赋》',
  });
}

/** ：Thất Sát、Phá Quân、Tham Lang */
function detectShaPoLang(chart: ZiweiChart, ming: Palace, patterns: Pattern[]) {
  const sanFangSet = sanFangAllStars(chart);
  const has = ['Thất Sát', 'Phá Quân', 'Tham Lang'].filter(s => sanFangSet.has(s));
  if (has.length < 3) return;

  const required = ['Thất Sát、Phá Quân、Tham Lang三星齐入Mệnh Cung三方四正'];
  const bonus: string[] = [];
  const breaking: string[] = [];
  if (sanFangHasSiHua(chart, 'Lộc') || sanFangHasSiHua(chart, 'Quyền')) bonus.push('三方有Hóa Lộc或Hóa Quyền（动得有力）');
  if (sanFangSet.has('Tả Phụ') && sanFangSet.has('Hữu Bật')) bonus.push('辅弼同会（变动中得贵人）');
  if (sanFangShaCount(chart, SHA_HARD) >= 3) breaking.push('煞星过重（动而无成）');
  if (hasShaInPalace(ming, SHA_KONG)) breaking.push('命坐空劫（动得辛苦）');

  patterns.push({
    name: '杀破狼',
    level: breaking.length ? 'caution' : 'good',
    description: 'Thất Sát、Phá Quân、Tham Lang三星会命，开创闯荡之命格。一生变动多、不甘平凡，宜创业、军警、业务、销售。中年后才能稳定守成，年轻时易因冲动失利。',
    palaces: getSanFangPalaces(chart).filter(p => has.includes(getMajorStarNames(p)[0])).map(p => p.name),
    conditions: { required, bonus, breaking },
    source: '《Tử Vi斗数全书·杀破狼》',
  });
}

/** ：Thiên Cơ、Thái Âm、Thiên Đồng、Thiên Lương */
function detectJiYueTongLiang(chart: ZiweiChart, ming: Palace, patterns: Pattern[]) {
  const sanFangSet = sanFangAllStars(chart);
  const has = ['Thiên Cơ', 'Thái Âm', 'Thiên Đồng', 'Thiên Lương'].filter(s => sanFangSet.has(s));
  if (has.length < 4) return;

  const required = ['Thiên Cơ、Thái Âm、Thiên Đồng、Thiên Lương四星齐入Mệnh Cung三方四正'];
  const bonus: string[] = [];
  const breaking: string[] = [];
  if (sanFangSet.has('Văn Xương') || sanFangSet.has('Văn Khúc')) bonus.push('再会昌曲');
  if (sanFangHasSiHua(chart, 'Khoa')) bonus.push('再会Hóa Khoa');
  if (sanFangShaCount(chart, SHA_HARD) >= 3) breaking.push('煞星过多（机月同梁忌煞）');
  if (hasShaInPalace(ming, SHA_HARD)) breaking.push('Mệnh Cung坐煞');

  patterns.push({
    name: '机月同梁',
    level: breaking.length ? 'good' : 'excellent',
    description: 'Thiên CơThái ÂmThiên ĐồngThiên Lương四星齐入命迁财官，文质彬彬、聪慧善谋。最适合公职、学术、文艺、医疗、服务等需稳定累积的行业，不宜大冒险大投机。',
    palaces: getSanFangPalaces(chart).filter(p => has.some(s => getMajorStarNames(p).includes(s))).map(p => p.name),
    conditions: { required, bonus, breaking },
    source: '《Tử Vi斗数全书·机月同梁格》',
  });
}

/** Liêm TrinhThiên Tướng： */
function detectLianXiang(chart: ZiweiChart, patterns: Pattern[]) {
  const lian = findStarPalace(chart, 'Liêm Trinh');
  const xiang = findStarPalace(chart, 'Thiên Tướng');
  if (!lian || !xiang || lian.branch !== xiang.branch) return;

  const inMing = lian.branch === chart.mingGongBranch;
  const required = ['Liêm TrinhThiên Tướng同宫'];
  const bonus: string[] = [];
  const breaking: string[] = [];
  if (hasStar(lian, 'Lộc Tồn') || getStarSiHua(lian, 'Liêm Trinh') === 'Lộc') bonus.push('见Lộc Tồn或Liêm TrinhHóa Lộc');
  if (sanFangAllStars(chart).has('Tả Phụ')) bonus.push('Tả Phụ会照');
  if (hasShaInPalace(lian, ['Kình Dương'])) breaking.push('廉相宫坐Kình Dương（廉杀羊倾向）');
  if (getStarSiHua(lian, 'Liêm Trinh') === 'Kỵ') breaking.push('Liêm TrinhHóa Kỵ');

  patterns.push({
    name: 'Liêm TrinhThiên Tướng格',
    level: breaking.length ? 'caution' : (inMing ? 'good' : 'neutral'),
    description: 'Liêm TrinhThiên Tướng同宫，印绶格局，主秉公处事、清廉之名，宜任公职、行政管理、法务、企划。怕见Kình DươngHóa Kỵ，则反主官非。',
    palaces: [lian.name],
    conditions: { required, bonus, breaking },
    source: '《Tử Vi斗数全书》',
  });
}

/** Vũ KhúcThất Sát：， */
function detectWuQiSha(chart: ZiweiChart, patterns: Pattern[]) {
  const wu = findStarPalace(chart, 'Vũ Khúc');
  const qi = findStarPalace(chart, 'Thất Sát');
  if (!wu || !qi || wu.branch !== qi.branch) return;

  const inMing = wu.branch === chart.mingGongBranch;
  const required = ['Vũ KhúcThất Sát同宫'];
  const bonus: string[] = [];
  const breaking: string[] = [];
  if (getStarSiHua(wu, 'Vũ Khúc') === 'Quyền') bonus.push('Vũ KhúcHóa Quyền');
  if (getStarSiHua(wu, 'Vũ Khúc') === 'Lộc') bonus.push('Vũ KhúcHóa Lộc');
  if (getStarSiHua(wu, 'Vũ Khúc') === 'Kỵ') breaking.push('Vũ KhúcHóa Kỵ（Vũ KhúcHóa Kỵ为财劫之兆）');
  if (hasShaInPalace(wu, ['Kình Dương', 'Đà La', 'Hỏa Tinh', 'Linh Tinh'])) breaking.push('武杀宫煞星过多');

  patterns.push({
    name: 'Vũ KhúcThất Sát',
    level: breaking.length ? 'caution' : (inMing ? 'excellent' : 'good'),
    description: 'Vũ KhúcThất Sát同宫，将星配财星，主果决刚毅、理财能力强，适合金融、军警、创业。但忌见Hóa Kỵ煞星，否则凶险。一生奋斗、积财但操心。',
    palaces: [wu.name],
    conditions: { required, bonus, breaking },
    source: '《Tử Vi斗数全书》',
  });
}

/** Thiên ĐồngThiên Lương： */
function detectTongLiang(chart: ZiweiChart, patterns: Pattern[]) {
  const tong = findStarPalace(chart, 'Thiên Đồng');
  const liang = findStarPalace(chart, 'Thiên Lương');
  if (!tong || !liang || tong.branch !== liang.branch) return;

  const required = ['Thiên ĐồngThiên Lương同宫'];
  const bonus: string[] = [];
  const breaking: string[] = [];
  if (sanFangAllStars(chart).has('Văn Xương')) bonus.push('Văn Xương会照');
  if (getStarSiHua(tong, 'Thiên Đồng') === 'Lộc') bonus.push('Thiên ĐồngHóa Lộc');
  if (hasShaInPalace(tong, SHA_HARD)) breaking.push('煞星同坐');

  patterns.push({
    name: 'Thiên ĐồngThiên Lương格',
    level: breaking.length ? 'neutral' : 'good',
    description: 'Thiên ĐồngThiên Lương同宫，福星与荫星共会，主宽厚和善、乐于助人，宜医疗、教育、宗教、社会公益。但偏温和保守，难成大富大贵之局。',
    palaces: [tong.name],
    conditions: { required, bonus, breaking },
    source: '《Tử Vi斗数全书》',
  });
}

/** ：Thái DươngThái Âm */
function detectRiYueTongGong(chart: ZiweiChart, patterns: Pattern[]) {
  const sun = findStarPalace(chart, 'Thái Dương');
  const moon = findStarPalace(chart, 'Thái Âm');
  if (!sun || !moon || sun.branch !== moon.branch) return;
  if (sun.branch !== 1 && sun.branch !== 7) return;  // (1)  (7)

  const inMing = sun.branch === chart.mingGongBranch;
  const required = [`Thái DươngThái Âm同入${BRANCH_NAMES[sun.branch]}宫`];
  const bonus: string[] = [];
  const breaking: string[] = [];
  if (sun.branch === 7) bonus.push('未宫日月同辉（古书云未宫日月双美）');
  if (sanFangAllStars(chart).has('Văn Xương') && sanFangAllStars(chart).has('Văn Khúc')) bonus.push('昌曲会照');
  if (hasShaInPalace(sun, SHA_HARD)) breaking.push('日月宫煞星同坐');

  patterns.push({
    name: '日月同宫',
    level: breaking.length ? 'good' : (inMing ? 'excellent' : 'good'),
    description: `Thái DươngThái Âm于${BRANCH_NAMES[sun.branch]}宫同宫，阴阳平衡，文武兼备。主异性缘佳、事业顺遂、名声远播。${sun.branch === 7 ? '未宫日月双美尤佳。' : '丑宫日月同宫力量较平。'}`,
    palaces: [sun.name],
    conditions: { required, bonus, breaking },
    source: '《Tử Vi斗数全书》',
  });
}

/** ：Thái DươngThái ÂmMệnh Cung */
function detectRiYueJiaMing(chart: ZiweiChart, patterns: Pattern[]) {
  const { prev, next } = getJiaPalaces(chart, chart.mingGongBranch);
  if (!prev || !next) return;
  const prevHasSun = hasStar(prev, 'Thái Dương');
  const prevHasMoon = hasStar(prev, 'Thái Âm');
  const nextHasSun = hasStar(next, 'Thái Dương');
  const nextHasMoon = hasStar(next, 'Thái Âm');
  const ok = (prevHasSun && nextHasMoon) || (prevHasMoon && nextHasSun);
  if (!ok) return;

  const sunPalace = prevHasSun ? prev : next;
  const moonPalace = prevHasMoon ? prev : next;
  const required = ['Thái DươngThái Âm分居Mệnh Cung前后两宫'];
  const bonus: string[] = [];
  const breaking: string[] = [];
  if (isBright(sunPalace, 'Thái Dương')) bonus.push('Thái Dương庙旺');
  if (isBright(moonPalace, 'Thái Âm')) bonus.push('Thái Âm庙旺');
  if (isDim(sunPalace, 'Thái Dương') || isDim(moonPalace, 'Thái Âm')) breaking.push('日月落陷（夹命无光）');

  patterns.push({
    name: '日月夹命',
    level: breaking.length ? 'good' : 'excellent',
    description: 'Thái DươngThái Âm分居Mệnh Cung两侧夹照，光明磊落，一生贵人相助，事业蓬勃。男主官贵，女主旺夫兴家。日月须不落陷方为真夹。',
    palaces: [sunPalace.name, moonPalace.name],
    conditions: { required, bonus, breaking },
    source: '《Tử Vi斗数全书·日月夹命》',
  });
}

/** ：Cự MônThái Dương */
function detectJuRiTongGong(chart: ZiweiChart, patterns: Pattern[]) {
  const ju = findStarPalace(chart, 'Cự Môn');
  const sun = findStarPalace(chart, 'Thái Dương');
  if (!ju || !sun || ju.branch !== sun.branch) return;
  if (ju.branch !== 2 && ju.branch !== 8) return;  // (2)  (8)

  const inMing = ju.branch === chart.mingGongBranch;
  const required = [`Cự MônThái Dương同入${BRANCH_NAMES[ju.branch]}宫`];
  const bonus: string[] = [];
  const breaking: string[] = [];
  if (ju.branch === 2) bonus.push('寅宫Thái Dương庙旺，Cự Môn得日光化解是非');
  if (getStarSiHua(ju, 'Cự Môn') === 'Lộc' || getStarSiHua(ju, 'Cự Môn') === 'Quyền') bonus.push('Cự MônHóa Lộc/Hóa Quyền（口才生财）');
  if (getStarSiHua(ju, 'Cự Môn') === 'Kỵ') breaking.push('Cự MônHóa Kỵ（口舌官非）');
  if (ju.branch === 8) breaking.push('申宫Thái Dương偏西，Cự Môn暗曜更显');

  patterns.push({
    name: '巨日同宫',
    level: breaking.length ? 'caution' : (inMing && ju.branch === 2 ? 'excellent' : 'good'),
    description: `Cự MônThái Dương同${BRANCH_NAMES[ju.branch]}宫，Thái Dương化解Cự Môn暗曜，主以口才、传媒、外语、专业立业。寅宫为佳，申宫力减。怕Cự MônHóa Kỵ则官非。`,
    palaces: [ju.name],
    conditions: { required, bonus, breaking },
    source: '《Tử Vi斗数全书·巨日同宫》',
  });
}

/** ：Cự Môn */
function detectShiZhongYinYu(chart: ZiweiChart, ming: Palace, patterns: Pattern[]) {
  if (!hasStar(ming, 'Cự Môn')) return;
  if (ming.branch !== 0 && ming.branch !== 6) return;  // (0)  (6)

  const required = [`Cự Môn入命于${BRANCH_NAMES[ming.branch]}宫`];
  const bonus: string[] = [];
  const breaking: string[] = [];
  if (getStarSiHua(ming, 'Cự Môn') === 'Lộc' || getStarSiHua(ming, 'Cự Môn') === 'Quyền') bonus.push('Cự MônHóa Lộc/Hóa Quyền');
  if (sanFangAllStars(chart).has('Văn Xương')) bonus.push('Văn Xương会照（石中隐玉得明）');
  if (getStarSiHua(ming, 'Cự Môn') === 'Kỵ') breaking.push('Cự MônHóa Kỵ（玉藏深泥）');
  if (hasShaInPalace(ming, SHA_HARD)) breaking.push('命坐煞星');

  patterns.push({
    name: '石中隐玉',
    level: breaking.length ? 'caution' : 'excellent',
    description: 'Cự Môn坐命子午，外表平凡而内蕴才学。早年默默无闻、中年方显贵气，宜走专业、研究、口才、传媒。需有禄权或Văn Xương相助方能"凿石见玉"。',
    palaces: ['Mệnh Cung'],
    conditions: { required, bonus, breaking },
    source: '《Tử Vi斗数骨髓赋·石中隐玉》',
  });
}

/** ：Mệnh Cung，Thái DươngThái Âm */
function detectMingZhuChuHai(chart: ZiweiChart, ming: Palace, patterns: Pattern[]) {
  if (ming.branch !== 7) return;   // 
  if (getMajorStarNames(ming).length > 0) return;   // Mệnh Cung
  const dui = getDuiGong(chart, ming.branch);
  if (!dui) return;
  if (!hasStar(dui, 'Thái Dương') || !hasStar(dui, 'Thái Âm')) return;

  const required = ['Mệnh Cung在未为空宫', '对宫丑宫为Thái DươngThái Âm同度'];
  const bonus: string[] = [];
  const breaking: string[] = [];
  if (sanFangAllStars(chart).has('Văn Xương') || sanFangAllStars(chart).has('Văn Khúc')) bonus.push('再会昌曲');
  if (sanFangAllStars(chart).has('Tả Phụ') || sanFangAllStars(chart).has('Hữu Bật')) bonus.push('辅弼相助');
  if (sanFangShaCount(chart, SHA_HARD) >= 2) breaking.push('煞星会照（珠光黯淡）');

  patterns.push({
    name: '明珠出海',
    level: breaking.length ? 'good' : 'excellent',
    description: '命未空宫，对宫丑宫日月同辉拱照，号"明珠出海"。主出生平凡、后天努力出头，宜远赴他乡、学术研究或大公司高位，主大富大贵。',
    palaces: ['Mệnh Cung', dui.name],
    conditions: { required, bonus, breaking },
    source: '《Tử Vi斗数全集·明珠出海》',
  });
}

/** Tử Vi */
function detectZiWeiInMing(chart: ZiweiChart, ming: Palace, patterns: Pattern[]) {
  if (!hasStar(ming, 'Tử Vi') || hasStar(ming, 'Thiên Phủ')) return;

  const required = ['Tử Vi独坐Mệnh Cung（无Thiên Phủ同坐）'];
  const bonus: string[] = [];
  const breaking: string[] = [];
  const sanFangSet = sanFangAllStars(chart);
  if (sanFangSet.has('Tả Phụ') && sanFangSet.has('Hữu Bật')) bonus.push('Tả PhụHữu Bật同会');
  if (sanFangSet.has('Văn Xương') && sanFangSet.has('Văn Khúc')) bonus.push('Văn XươngVăn Khúc同会');
  if (!sanFangSet.has('Tả Phụ') && !sanFangSet.has('Hữu Bật')) breaking.push('无辅弼（孤君无臣）');
  if (hasShaInPalace(ming, SHA_KONG)) breaking.push('Tử Vi遇空劫（古书最忌）');

  patterns.push({
    name: 'Tử Vi入命',
    level: breaking.length ? 'caution' : (bonus.length ? 'excellent' : 'good'),
    description: 'Tử Vi独坐Mệnh Cung，帝王之星，自尊心强、有领导魅力。但Tử Vi最忌"在野孤君"——若无左右辅弼相会，反成孤高自傲、易招毁谤。',
    palaces: ['Mệnh Cung'],
    conditions: { required, bonus, breaking },
    source: '《Tử Vi斗数全书》',
  });
}

/**  */
function detectFuBiJiaMing(chart: ZiweiChart, patterns: Pattern[]) {
  const { prev, next } = getJiaPalaces(chart, chart.mingGongBranch);
  if (!prev || !next) return;
  const prevHasZuo = hasStar(prev, 'Tả Phụ');
  const prevHasYou = hasStar(prev, 'Hữu Bật');
  const nextHasZuo = hasStar(next, 'Tả Phụ');
  const nextHasYou = hasStar(next, 'Hữu Bật');
  if (!((prevHasZuo && nextHasYou) || (prevHasYou && nextHasZuo))) return;

  const required = ['Tả PhụHữu Bật分居Mệnh Cung前后两宫'];
  const bonus: string[] = [];
  const breaking: string[] = [];
  if (sanFangAllStars(chart).has('Thiên Khôi') || sanFangAllStars(chart).has('Thiên Việt')) bonus.push('再会魁钺');

  patterns.push({
    name: '辅弼夹命',
    level: 'excellent',
    description: 'Tả PhụHữu Bật夹命，传统论述认为此格象征贵人相助与福厚特质。适合走仕途、大企业管理等能发挥组织才能的方向。古书云"Tả PhụHữu Bật，终身福厚"——强调此格在组织协调中的优势。',
    palaces: ['Mệnh Cung', prev.name, next.name],
    conditions: { required, bonus, breaking },
    source: '《Tử Vi斗数全书·辅弼夹命》',
  });
}

/**  */
function detectChangQuJiaMing(chart: ZiweiChart, patterns: Pattern[]) {
  const { prev, next } = getJiaPalaces(chart, chart.mingGongBranch);
  if (!prev || !next) return;
  const prevHasChang = hasStar(prev, 'Văn Xương');
  const prevHasQu = hasStar(prev, 'Văn Khúc');
  const nextHasChang = hasStar(next, 'Văn Xương');
  const nextHasQu = hasStar(next, 'Văn Khúc');
  if (!((prevHasChang && nextHasQu) || (prevHasQu && nextHasChang))) return;

  patterns.push({
    name: '昌曲夹命',
    level: 'excellent',
    description: 'Văn XươngVăn Khúc夹Mệnh Cung，主聪明俊秀、文采斐然，宜走文教、学术、艺术、写作。古书云"昌曲夹命主科甲"，最利考运。',
    palaces: ['Mệnh Cung', prev.name, next.name],
    conditions: { required: ['Văn XươngVăn Khúc分居Mệnh Cung前后两宫'] },
    source: '《Tử Vi斗数全书》',
  });
}

/**  */
function detectKuiYueJiaMing(chart: ZiweiChart, patterns: Pattern[]) {
  const { prev, next } = getJiaPalaces(chart, chart.mingGongBranch);
  if (!prev || !next) return;
  const okA = hasStar(prev, 'Thiên Khôi') && hasStar(next, 'Thiên Việt');
  const okB = hasStar(prev, 'Thiên Việt') && hasStar(next, 'Thiên Khôi');
  if (!okA && !okB) return;

  patterns.push({
    name: '魁钺夹命',
    level: 'good',
    description: 'Thiên KhôiThiên Việt夹命，男称天乙、女称玉堂，一生贵人提携。考试、求职、关键时刻常有意外贵人相助。',
    palaces: ['Mệnh Cung', prev.name, next.name],
    conditions: { required: ['Thiên KhôiThiên Việt分居Mệnh Cung前后两宫'] },
    source: '《Tử Vi斗数全书》',
  });
}

/** ：Hóa Lộc + Lộc Tồn  */
function detectShuangLuChaoYuan(chart: ZiweiChart, ming: Palace, patterns: Pattern[]) {
  const sanFang = getSanFangPalaces(chart);
  let huaLuFound = false;
  let luCunFound = false;
  for (const p of sanFang) {
    if (p.stars.some(s => s.siHua === 'Lộc')) huaLuFound = true;
    if (hasStar(p, 'Lộc Tồn')) luCunFound = true;
  }
  if (!huaLuFound || !luCunFound) return;

  patterns.push({
    name: '双禄朝垣',
    level: 'excellent',
    description: 'Hóa Lộc、Lộc Tồn同会Mệnh Cung三方四正，财源涌动、衣食丰足。古书云"双禄朝垣，富比陶朱"，主一生不愁财，多有正财横财兼得。',
    palaces: sanFang.map(p => p.name),
    conditions: {
      required: ['Hóa Lộc会照三方四正', 'Lộc Tồn会照三方四正'],
      breaking: hasShaInPalace(ming, SHA_KONG) ? ['命坐空劫（双禄遇空，财来财去）'] : undefined,
    },
    source: '《Tử Vi斗数全书·双禄朝垣》',
  });
}

/** ：Hóa Lộc Hóa Quyền Hóa Khoa  */
function detectSanQiJiaHui(chart: ZiweiChart, patterns: Pattern[]) {
  const sanFangPalaces = getSanFangPalaces(chart);
  let lu = false, quan = false, ke = false;
  for (const p of sanFangPalaces) {
    for (const s of p.stars) {
      if (s.siHua === 'Lộc') lu = true;
      if (s.siHua === 'Quyền') quan = true;
      if (s.siHua === 'Khoa') ke = true;
    }
  }
  if (!(lu && quan && ke)) return;

  patterns.push({
    name: '三奇加会',
    level: 'excellent',
    description: 'Hóa Lộc、Hóa Quyền、Hóa Khoa三吉化齐会Mệnh Cung三方四正，号称"三奇加会"。主一生功名、财富、贵人三全，是Tử Vi斗数最高吉格之一。',
    palaces: sanFangPalaces.map(p => p.name),
    conditions: { required: ['Hóa Lộc、Hóa Quyền、Hóa Khoa三吉化齐会Mệnh Cung三方四正'] },
    source: '《Tử Vi斗数全书·三奇加会》',
  });
}

/** Hóa Lộc// */
function detectHuaLuRuMing(chart: ZiweiChart, ming: Palace, patterns: Pattern[]) {
  const huaLuStar = ming.stars.find(s => s.siHua === 'Lộc' && s.type === 'major');
  if (!huaLuStar) return;

  patterns.push({
    name: `${huaLuStar.name}Hóa Lộc入命`,
    level: 'good',
    description: `${huaLuStar.name}Hóa Lộc坐命，主生财顺利、人缘佳、机缘多。${huaLuStar.name === 'Vũ Khúc' ? 'Vũ KhúcHóa Lộc属正财，宜实业、金融。' : huaLuStar.name === 'Thái Âm' ? 'Thái ÂmHóa Lộc属阴财、不动产。' : huaLuStar.name === 'Tham Lang' ? 'Tham LangHóa Lộc属人脉财、桃花财。' : ''}`,
    palaces: ['Mệnh Cung'],
    conditions: { required: [`${huaLuStar.name}Hóa Lộc坐Mệnh Cung`] },
    source: '《Tử Vi斗数全书》',
  });
}

// ──────────────────  ──────────────────

/** Hóa Kỵ/ */
function detectHuaJiRuMingQian(chart: ZiweiChart, patterns: Pattern[]) {
  const qianBranch = (chart.mingGongBranch + 6) % 12;
  for (const palace of chart.palaces) {
    if (palace.branch !== chart.mingGongBranch && palace.branch !== qianBranch) continue;
    const jiStar = palace.stars.find(s => s.siHua === 'Kỵ' && s.type === 'major');
    if (!jiStar) continue;

    const inMing = palace.branch === chart.mingGongBranch;
    patterns.push({
      name: `${jiStar.name}Hóa Kỵ入${inMing ? '命' : '迁'}`,
      level: 'caution',
      description: inMing
        ? `${jiStar.name}Hóa Kỵ坐Mệnh Cung，需留意自身固执、心理障碍或健康隐患，凡事退一步思考。Hóa Kỵ不一定坏，代表此星能量需要特别关注。`
        : `${jiStar.name}Hóa Kỵ坐Thiên Di Cung，外出、远行、人际关系易有波折，宜守不宜动。`,
      palaces: [palace.name],
      conditions: { required: [`${jiStar.name}Hóa Kỵ坐${inMing ? '命' : '迁'}宫`] },
      source: '《Tử Vi斗数全书》',
    });
  }
}

/** ：Hóa Kỵ，Kình DươngĐà La */
function detectYangTuoJiaJi(chart: ZiweiChart, patterns: Pattern[]) {
  for (const palace of chart.palaces) {
    const jiStar = palace.stars.find(s => s.siHua === 'Kỵ');
    if (!jiStar) continue;
    if (palace.branch !== chart.mingGongBranch) continue;   // Mệnh Cung

    const { prev, next } = getJiaPalaces(chart, palace.branch);
    if (!prev || !next) continue;
    const aPrev = hasStar(prev, 'Kình Dương') && hasStar(next, 'Đà La');
    const aNext = hasStar(prev, 'Đà La') && hasStar(next, 'Kình Dương');
    if (!aPrev && !aNext) continue;

    patterns.push({
      name: '羊陀夹忌',
      level: 'caution',
      description: 'Hóa Kỵ坐命，左右Kình DươngĐà La夹命，古书云"羊陀夹忌为败局"，主一生劳碌奔波、坎坷不顺、身心俱疲。需以德行修养与积极做事化解，凡事谨慎为上。',
      palaces: ['Mệnh Cung', prev.name, next.name],
      conditions: { required: ['Hóa Kỵ坐命', 'Kình DươngĐà La分居Mệnh Cung前后两宫'] },
      source: '《Tử Vi斗数骨髓赋·羊陀夹忌》',
    });
    return;
  }
}

/** ：Hỏa TinhLinh TinhMệnh Cung */
function detectHuoLingJiaMing(chart: ZiweiChart, patterns: Pattern[]) {
  const { prev, next } = getJiaPalaces(chart, chart.mingGongBranch);
  if (!prev || !next) return;
  const okA = hasStar(prev, 'Hỏa Tinh') && hasStar(next, 'Linh Tinh');
  const okB = hasStar(prev, 'Linh Tinh') && hasStar(next, 'Hỏa Tinh');
  if (!okA && !okB) return;

  patterns.push({
    name: '火铃夹命',
    level: 'caution',
    description: 'Hỏa TinhLinh Tinh分居Mệnh Cung前后两宫夹命，主性急、易冲动、突发意外或纠纷。需培养耐性、避免冲动决策。',
    palaces: ['Mệnh Cung', prev.name, next.name],
    conditions: { required: ['Hỏa TinhLinh Tinh分居Mệnh Cung前后两宫'] },
    source: '《Tử Vi斗数全书》',
  });
}

/** ：Địa KhôngĐịa KiếpMệnh Cung */
function detectKongJieJiaMing(chart: ZiweiChart, patterns: Pattern[]) {
  const { prev, next } = getJiaPalaces(chart, chart.mingGongBranch);
  if (!prev || !next) return;
  const okA = hasStar(prev, 'Địa Không') && hasStar(next, 'Địa Kiếp');
  const okB = hasStar(prev, 'Địa Kiếp') && hasStar(next, 'Địa Không');
  if (!okA && !okB) return;

  patterns.push({
    name: '空劫夹命',
    level: 'caution',
    description: 'Địa KhôngĐịa Kiếp夹命，主财来财去、思想脱俗、易遁入宗教哲学。古书云"空劫夹命，财不聚"。宜技艺、宗教、研究等不重物质之业。',
    palaces: ['Mệnh Cung', prev.name, next.name],
    conditions: { required: ['Địa KhôngĐịa Kiếp分居Mệnh Cung前后两宫'] },
    source: '《Tử Vi斗数全书》',
  });
}

/** ：Liêm Trinh、Thất Sát、Kình Dương（） */
function detectLianShaYang(chart: ZiweiChart, patterns: Pattern[]) {
  const sanFangSet = sanFangAllStars(chart);
  if (!(sanFangSet.has('Liêm Trinh') && sanFangSet.has('Thất Sát') && sanFangSet.has('Kình Dương'))) return;

  patterns.push({
    name: '廉杀羊',
    level: 'caution',
    description: 'Liêm Trinh、Thất Sát、Kình Dương三星会照Mệnh Cung三方，传统论述中标记为需要特别关注的组合。此格在大限流年触发时提醒保持谨慎态度：驾驶安全、人际和平、医疗决策需理性——强调主动管理而非消极宿命。',
    palaces: ['Mệnh Cung'],
    conditions: { required: ['Liêm Trinh、Thất Sát、Kình Dương三星会照三方四正'] },
    source: '《Tử Vi斗数全书·廉杀羊》',
  });
}

/** ：Cự Môn、Hỏa Tinh、Kình Dương */
function detectJuHuoYang(chart: ZiweiChart, patterns: Pattern[]) {
  const sanFangSet = sanFangAllStars(chart);
  if (!(sanFangSet.has('Cự Môn') && sanFangSet.has('Hỏa Tinh') && sanFangSet.has('Kình Dương'))) return;

  patterns.push({
    name: '巨火羊',
    level: 'caution',
    description: 'Cự Môn、Hỏa Tinh、Kình Dương三星会照，传统古籍记载此格为需要警惕之组合（古文"终身缢死"为宿命论表述，今已不适用）。现代理解为：此组合象征直言易触发冲突、情绪激烈时需要自我觉察。修养方向是：练习温和表达、主动化解对立、培养情绪管理。',
    palaces: ['Mệnh Cung'],
    conditions: { required: ['Cự Môn、Hỏa Tinh、Kình Dương三星会照三方四正'] },
    source: '《Tử Vi斗数骨髓赋·巨火羊》',
  });
}

/** ：Linh Tinh、Văn Xương、Đà La、Vũ Khúc（） */
function detectLingChangTuoWu(chart: ZiweiChart, patterns: Pattern[]) {
  const sanFangSet = sanFangAllStars(chart);
  if (!(sanFangSet.has('Linh Tinh') && sanFangSet.has('Văn Xương') && sanFangSet.has('Đà La') && sanFangSet.has('Vũ Khúc'))) return;

  patterns.push({
    name: '铃昌陀武',
    level: 'caution',
    description: 'Linh Tinh、Văn Xương、Đà La、Vũ Khúc四星齐会，传统古籍记载此为需要特别关注之组合（古文"限至投河"为宿命论表述，非现代理解）。现代建议为：此组合在大限流年触发时，提醒理性处理重大决策、关注情绪波动、维持生活的稳定性——强调主动管理而非消极等待。',
    palaces: ['Mệnh Cung'],
    conditions: { required: ['Linh Tinh、Văn Xương、Đà La、Vũ Khúc四星会照三方四正'] },
    source: '《Tử Vi斗数骨髓赋·铃昌陀武》',
  });
}

/** ：Kình Dương */
function detectMaTouDaiJian(chart: ZiweiChart, ming: Palace, patterns: Pattern[]) {
  if (ming.branch !== 6) return;   // 
  if (!hasStar(ming, 'Kình Dương')) return;

  const required = ['Kình Dương于午宫坐命'];
  const bonus: string[] = [];
  const breaking: string[] = [];
  if (sanFangAllStars(chart).has('Thất Sát') || sanFangAllStars(chart).has('Phá Quân')) bonus.push('再会Thất Sát或Phá Quân（武职大贵）');
  if (sanFangAllStars(chart).has('Thiên Khôi') || sanFangAllStars(chart).has('Thiên Việt')) bonus.push('魁钺加照');

  patterns.push({
    name: '马头带箭',
    level: bonus.length ? 'good' : 'caution',
    description: 'Kình Dương于午宫坐命，号"马头带箭"，古书云"威镇边疆"。此格象征果决行动力与竞争精神，适合需要执行力与果敢决策的职业方向。传统论述同时提醒此格需要配合吉利星曜才能最优发挥——强调组合影响而非单星独论。',
    palaces: ['Mệnh Cung'],
    conditions: { required, bonus },
    source: '《Tử Vi斗数骨髓赋·马头带箭》',
  });
}

// ────────────────── （）──────────────────
// ： 1-3 ， 30+ 。
// ，level  neutral / good。

/** Lộc Tồn：Lộc Tồn（Mệnh Cung） */
function detectLuCunShouShen(chart: ZiweiChart, patterns: Pattern[]) {
  const luCunPalace = findStarPalace(chart, 'Lộc Tồn');
  if (!luCunPalace) return;
  const inMing = luCunPalace.branch === chart.mingGongBranch;
  const inShen = luCunPalace.branch === chart.shenGongBranch;
  if (!inMing && !inShen) return;
  patterns.push({
    name: inMing ? 'Lộc Tồn守命' : 'Lộc Tồn守身',
    level: 'good',
    description: inMing
      ? 'Lộc Tồn坐命，主一生衣食无忧、财禄稳定。性格保守，善积累，但羊陀夹禄须防小人。最宜配Hóa Lộc、Tả PhụHữu Bật方为大格。'
      : 'Lộc Tồn入身宫，主中年后财源稳定、得禄自享。倪师说「Lộc Tồn入身，财气近身」——配偶或事业方向能带来稳定财禄。',
    palaces: [inMing ? 'Mệnh Cung' : '身宫'],
    conditions: { required: [inMing ? 'Lộc Tồn入Mệnh Cung' : 'Lộc Tồn入身宫'] },
    source: '《Tử Vi斗数全书·Lộc Tồn星》',
  });
}

/** Thiên Mã/： */
function detectTianMaRuMing(chart: ZiweiChart, patterns: Pattern[]) {
  const tianMaPalace = findStarPalace(chart, 'Thiên Mã');
  if (!tianMaPalace) return;
  const inMing = tianMaPalace.branch === chart.mingGongBranch;
  const inQian = tianMaPalace.branch === ((chart.mingGongBranch + 6) % 12);
  if (!inMing && !inQian) return;
  patterns.push({
    name: inMing ? 'Thiên Mã入命' : 'Thiên Mã在迁',
    level: 'neutral',
    description: inMing
      ? 'Thiên Mã坐命，主一生奔波、动中得财，宜走商旅、外勤、跨界发展。倪师说「Thiên Mã入命，无禄不发」——若再会Lộc Tồn或Hóa Lộc即「禄马交驰」之富格。'
      : 'Thiên Mã在Thiên Di Cung，主外出有利、远行得财，宜异乡发展。配Hóa Lộc主异地生财，配煞星则旅途多波折。',
    palaces: [tianMaPalace.name],
    conditions: { required: [inMing ? 'Thiên Mã入Mệnh Cung' : 'Thiên Mã入Thiên Di Cung'] },
    source: '《Tử Vi斗数全书·Thiên Mã星》',
  });
}

/** Hóa Lộc：Tài Bạch CungHóa Lộc */
function detectHuaLuRuCai(chart: ZiweiChart, patterns: Pattern[]) {
  const cai = chart.palaces.find(p => p.name === '财帛');
  if (!cai) return;
  const luStar = cai.stars.find(s => s.type === 'major' && s.siHua === 'Lộc');
  if (!luStar) return;
  patterns.push({
    name: 'Hóa Lộc入财',
    level: 'good',
    description: `${luStar.name}Hóa Lộc入Tài Bạch Cung，主财源畅通、收入稳定。倪师讲Hóa Lộc是「正财」象征——这个Hóa Lộc星所代表的能力（${luStar.name}的核心特质）是你赚钱的主轴。配Lộc Tồn或Thiên Mã则财源更广。`,
    palaces: ['财帛'],
    conditions: { required: [`${luStar.name}Hóa Lộc入Tài Bạch Cung`] },
    source: '《Tử Vi斗数全书·四化论》',
  });
}

/** Hóa Quyền：Quan Lộc CungHóa Quyền */
function detectHuaQuanRuGuan(chart: ZiweiChart, patterns: Pattern[]) {
  const guan = chart.palaces.find(p => p.name === '官禄');
  if (!guan) return;
  const quanStar = guan.stars.find(s => s.type === 'major' && s.siHua === 'Quyền');
  if (!quanStar) return;
  patterns.push({
    name: 'Hóa Quyền入官',
    level: 'good',
    description: `${quanStar.name}Hóa Quyền入Quan Lộc Cung，主事业有掌控力、能担当独当一面的职位。Hóa Quyền代表权力与执行力——${quanStar.name}Hóa Quyền说明你在事业上能成为决策者或核心执行者，宜走管理或技术权威路线。`,
    palaces: ['官禄'],
    conditions: { required: [`${quanStar.name}Hóa Quyền入Quan Lộc Cung`] },
    source: '《Tử Vi斗数全书·四化论》',
  });
}

/** Hóa Khoa/： */
function detectHuaKeRuMingShen(chart: ZiweiChart, patterns: Pattern[]) {
  const ming = chart.palaces.find(p => p.branch === chart.mingGongBranch);
  const shen = chart.palaces.find(p => p.branch === chart.shenGongBranch);
  const target = [ming, shen].filter((p): p is Palace => Boolean(p));
  for (const p of target) {
    const keStar = p.stars.find(s => s.type === 'major' && s.siHua === 'Khoa');
    if (!keStar) continue;
    const isMing = p.branch === chart.mingGongBranch;
    patterns.push({
      name: isMing ? 'Hóa Khoa入命' : 'Hóa Khoa入身',
      level: 'good',
      description: `${keStar.name}Hóa Khoa入${isMing ? '命' : '身'}宫，主名声、文书、学术运。倪师讲Hóa Khoa是「贵人星」——${keStar.name}Hóa Khoa带来的是被人看重的特质，宜从事文书、教育、研究、咨询、文创等“以名取利”的方向。`,
      palaces: [isMing ? 'Mệnh Cung' : '身宫'],
      conditions: { required: [`${keStar.name}Hóa Khoa入${isMing ? '命' : '身'}宫`] },
      source: '《Tử Vi斗数全书·四化论》',
    });
    return; // 
  }
}

/** （3 ，）：Thiên Cơ/Thái Âm/Thiên Đồng/Thiên Lương  3  */
function detectJiYueTongLiangPartial(chart: ZiweiChart, ming: Palace, patterns: Pattern[]) {
  const sanFangSet = sanFangAllStars(chart);
  const has = ['Thiên Cơ', 'Thái Âm', 'Thiên Đồng', 'Thiên Lương'].filter(s => sanFangSet.has(s));
  if (has.length !== 3) return; // 4  detectJiYueTongLiang 
  //  detectJiYueTongLiang （4 ）
  const missing = ['Thiên Cơ', 'Thái Âm', 'Thiên Đồng', 'Thiên Lương'].filter(s => !sanFangSet.has(s));
  patterns.push({
    name: '机月同梁三星会',
    level: 'neutral',
    description: `机月同梁需Thiên Cơ、Thái Âm、Thiên Đồng、Thiên Lương四星齐会三方四正方为完整真格；本盘只会齐其中 3 颗（${has.join('、')}），缺${missing.join('、')}未会，并非完整真格，力量减一档。文质带谋，宜公职、教研、医疗、服务等靠积累与稳定的行业，关键看缺位星与四化的配合。`,
    palaces: getSanFangPalaces(chart).filter(p => has.some(s => getMajorStarNames(p).includes(s))).map(p => p.name),
    conditions: { required: [`三方四正会${has.join('、')}（机月同梁缺${missing.join('、')}）`] },
    source: '《Tử Vi斗数全书·机月同梁格》',
  });
  void ming;
}

/** ：Văn Xương+Văn Khúc */
function detectChangQuTongHui(chart: ZiweiChart, patterns: Pattern[]) {
  const sanFangSet = sanFangAllStars(chart);
  if (!sanFangSet.has('Văn Xương') || !sanFangSet.has('Văn Khúc')) return;
  const ming = chart.palaces.find(p => p.branch === chart.mingGongBranch);
  if (!ming) return;
  const inMing = hasStar(ming, 'Văn Xương') && hasStar(ming, 'Văn Khúc');
  patterns.push({
    name: inMing ? '昌曲坐命' : '昌曲同会',
    level: 'good',
    description: inMing
      ? 'Văn XươngVăn Khúc同入Mệnh Cung，主聪明俊秀、文采斐然，宜文学、教育、写作、咨询。最忌Hóa Kỵ——昌曲Hóa Kỵ主文书契约暗亏。'
      : 'Văn XươngVăn Khúc同会三方四正，主才华横溢、口才文笔俱佳。宜走需要表达与文采的行业，Hóa Khoa加持则名声大显。',
    palaces: ['Mệnh Cung'],
    conditions: { required: ['Văn Xương、Văn Khúc同会Mệnh Cung三方四正'] },
    source: '《Tử Vi斗数全书·文星论》',
  });
}

/** ：Tả Phụ+Hữu Bật */
function detectFuBiTongHui(chart: ZiweiChart, patterns: Pattern[]) {
  const sanFangSet = sanFangAllStars(chart);
  if (!sanFangSet.has('Tả Phụ') || !sanFangSet.has('Hữu Bật')) return;
  patterns.push({
    name: '辅弼同会',
    level: 'good',
    description: 'Tả PhụHữu Bật同会Mệnh Cung三方四正，主一生贵人不绝、人缘极佳。最宜领导岗位与团队合作型工作。倪师说「辅弼夹命，平生贵人多」——你不是单打独斗的命，要善用人际网络。',
    palaces: ['Mệnh Cung'],
    conditions: { required: ['Tả Phụ、Hữu Bật同会Mệnh Cung三方四正'] },
    source: '《Tử Vi斗数全书·辅弼论》',
  });
}

/** ：Thiên Khôi+Thiên Việt */
function detectKuiYueTongHui(chart: ZiweiChart, patterns: Pattern[]) {
  const sanFangSet = sanFangAllStars(chart);
  if (!sanFangSet.has('Thiên Khôi') || !sanFangSet.has('Thiên Việt')) return;
  patterns.push({
    name: '魁钺同会',
    level: 'good',
    description: 'Thiên KhôiThiên Việt同会Mệnh Cung三方四正，主"天乙贵人"加持，关键时刻总有贵人提携。倪师说「魁钺夹命，必为贵人」——遇到困难时身边会出现得力相助者，宜主动维护人脉。',
    palaces: ['Mệnh Cung'],
    conditions: { required: ['Thiên Khôi、Thiên Việt同会Mệnh Cung三方四正'] },
    source: '《Tử Vi斗数全书·魁钺论》',
  });
}

/** ：Hóa Khoa + Hóa Quyền  */
function detectKeQuanShuangHui(chart: ZiweiChart, patterns: Pattern[]) {
  const sfPalaces = getSanFangPalaces(chart);
  let hasKe = false, hasQuan = false;
  for (const p of sfPalaces) {
    for (const s of p.stars) {
      if (s.type === 'major' && s.siHua === 'Khoa') hasKe = true;
      if (s.type === 'major' && s.siHua === 'Quyền') hasQuan = true;
    }
  }
  if (!hasKe || !hasQuan) return;
  patterns.push({
    name: '科权双会',
    level: 'good',
    description: 'Hóa Khoa + Hóa Quyền 同会三方四正，主名权双美——既有学识/名声（科），又有掌控力（权），宜走"专业权威"路线（如医生、律师、教授、技术骨干），名利双收且根基扎实。',
    palaces: ['Mệnh Cung'],
    conditions: { required: ['Hóa Khoa、Hóa Quyền同会Mệnh Cung三方四正'] },
    source: '《Tử Vi斗数全书·四化会照》',
  });
}

// ────────────────── 《》 ·  ──────────────────
//
// 〈〉27 /〈〉6 /〈〉8  41 
// （〈〉8 ，，）。
// patterns-dinggui/dingfu/dingpin.ts：，；
//  unreachable，。：
//  -  41 ：，/ UI ；
//  - ：description ，source ，。
// （/// 4 ），
//  bonus/breaking ——，
// 。
// ： unreachable（「」
// ， patterns-dinggui.ts  10 ），；
// 「」， wrong。

interface QuanshuHit {
  no: number;
  name: string;
  note: string;
  status: string;
}

function detectQuanshuStrict(chart: ZiweiChart): Pattern[] {
  const out: Pattern[] = [];
  const push = (hits: QuanshuHit[], table: string, level: Pattern['level']) => {
    for (const h of hits) {
      const tag = h.status === 'disputed' ? '〔存疑格：注文歧义，按最通行读法判定〕' : '';
      out.push({
        name: h.name,
        level,
        description: `原书第${h.no}条：「${h.note}」${tag}`,
        palaces: ['Mệnh Cung'],
        conditions: { required: [`《全书》${table}第${h.no}条：${h.note}`] },
        source: `《Tử Vi斗数全书·卷一·${table}》第${h.no}条`,
      });
    }
  };
  push(detectDingGui(chart), '定贵局', 'excellent');
  push(detectDingFu(chart), '定富局', 'good');
  push(detectDingPin(chart), '定贫贱局', 'caution');
  return out;
}

// ──────────────────  ──────────────────
export function detectPatterns(chart: ZiweiChart): Pattern[] {
  const patterns: Pattern[] = [];
  const ming = chart.palaces.find(p => p.branch === chart.mingGongBranch);
  if (!ming) return patterns;

  // 
  detectJunChenQingHui(chart, ming, patterns);
  detectZiFu(chart, ming, patterns);
  detectFuXiangChaoYuan(chart, ming, patterns);
  detectYangLiangChangLu(chart, ming, patterns);
  detectHuoTanLingTan(chart, ming, patterns);
  detectWuTan(chart, ming, patterns);
  detectShaPoLang(chart, ming, patterns);
  detectJiYueTongLiang(chart, ming, patterns);

  // 
  detectLianXiang(chart, patterns);
  detectWuQiSha(chart, patterns);
  detectTongLiang(chart, patterns);
  detectRiYueTongGong(chart, patterns);
  detectRiYueJiaMing(chart, patterns);
  detectJuRiTongGong(chart, patterns);
  detectShiZhongYinYu(chart, ming, patterns);
  detectMingZhuChuHai(chart, ming, patterns);
  detectZiWeiInMing(chart, ming, patterns);

  // 
  detectFuBiJiaMing(chart, patterns);
  detectChangQuJiaMing(chart, patterns);
  detectKuiYueJiaMing(chart, patterns);
  detectShuangLuChaoYuan(chart, ming, patterns);
  detectSanQiJiaHui(chart, patterns);
  detectHuaLuRuMing(chart, ming, patterns);

  // 
  detectHuaJiRuMingQian(chart, patterns);
  detectYangTuoJiaJi(chart, patterns);
  detectHuoLingJiaMing(chart, patterns);
  detectKongJieJiaMing(chart, patterns);
  detectLianShaYang(chart, patterns);
  detectJuHuoYang(chart, patterns);
  detectLingChangTuoWu(chart, patterns);
  detectMaTouDaiJian(chart, ming, patterns);

  // （， 1-3 ）
  detectLuCunShouShen(chart, patterns);
  detectTianMaRuMing(chart, patterns);
  detectHuaLuRuCai(chart, patterns);
  detectHuaQuanRuGuan(chart, patterns);
  detectHuaKeRuMingShen(chart, patterns);
  detectJiYueTongLiangPartial(chart, ming, patterns);
  detectChangQuTongHui(chart, patterns);
  detectFuBiTongHui(chart, patterns);
  detectKuiYueTongHui(chart, patterns);
  detectKeQuanShuangHui(chart, patterns);

  // 《》（，）
  const strict = detectQuanshuStrict(chart);
  const looseByName = new Map(patterns.map(p => [p.name, p]));
  const out = patterns.slice();
  for (const s of strict) {
    const loose = looseByName.get(s.name);
    if (loose) {
      const idx = out.indexOf(loose);
      out[idx] = {
        ...s,
        conditions: {
          required: s.conditions!.required,
          bonus: loose.conditions?.bonus,
          breaking: loose.conditions?.breaking,
        },
      };
    } else {
      out.push(s);
    }
  }
  return out;
}

// ────────────────── Mệnh Cung（）──────────────────
export function getMingGongSummary(chart: ZiweiChart): {
  stars: string[];
  keywords: string[];
  nature: string;
} {
  const mingPalace = chart.palaces.find(p => p.branch === chart.mingGongBranch);
  if (!mingPalace) return { stars: [], keywords: [], nature: '' };

  const majorStars = mingPalace.stars.filter(s => s.type === 'major');
  const starNames = majorStars.map(s => s.name);

  const keywordMap: Record<string, string[]> = {
    'Tử Vi': ['尊贵', '独立', '领导'],
    'Thiên Cơ': ['智慧', '机变', '善谋'],
    'Thái Dương': ['阳刚', '官贵', '慷慨'],
    'Vũ Khúc': ['财富', '刚毅', '果断'],
    'Thiên Đồng': ['温和', '享福', '随缘'],
    'Liêm Trinh': ['才艺', '桃花', '多变'],
    'Thiên Phủ': ['财库', '稳重', '保守'],
    'Thái Âm': ['柔美', '财富', '细腻'],
    'Tham Lang': ['欲望', '桃花', '多才'],
    'Cự Môn': ['善辩', '多思', '口才'],
    'Thiên Tướng': ['辅佐', '行政', '稳健'],
    'Thiên Lương': ['荫护', '医药', '长辈'],
    'Thất Sát': ['将星', '果决', '孤克'],
    'Phá Quân': ['开创', '变动', '破旧'],
  };

  const natureMap: Record<string, string> = {
    'Tử Vi': '帝王星', 'Thiên Cơ': '智慧星', 'Thái Dương': '贵人星',
    'Vũ Khúc': '财帛星', 'Thiên Đồng': '福德星', 'Liêm Trinh': '桃花星',
    'Thiên Phủ': '财库星', 'Thái Âm': '财富星', 'Tham Lang': '桃花星',
    'Cự Môn': '是非星', 'Thiên Tướng': '印绶星', 'Thiên Lương': '荫庇星',
    'Thất Sát': '将帅星', 'Phá Quân': '变动星',
  };

  const keywords = starNames.flatMap(n => keywordMap[n] ?? []).slice(0, 5);
  const nature = starNames.length > 0 ? (natureMap[starNames[0]] ?? '') : '空宫';

  return { stars: starNames, keywords, nature };
}
