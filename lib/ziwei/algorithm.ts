/**
 * Tử Vi —  iztro 
 * https://github.com/SylarLong/iztro
 */

import { astro } from 'iztro';
import { Solar, LunarMonth } from 'lunar-javascript';
import type { BirthInfo, LunarInfo, Star, Palace, DaXian, DaXianSiHua, ZiweiChart } from './types';
import { BRANCHES, STEMS } from './constants';
import { schoolStarBrightness, type BrightnessSchool } from './school-data';
import { SCHOOL_AX } from './school-tables.generated';
import { DEFAULT_LEAP_MONTH } from './school-config';
// ，（《 03》：）
// import { detectSelfSihua, getSiHuaByStem } from './sihua';

// Tử Vi（//）""（）。
// ：1999/2/11 （=2/4），(2/16) → ，。
//  iztro ////Tử Vi — 。
//
// ★ （2026-05-12）：
//  yearDivide:'exact'（）→  'normal'（）
// ："、"，
// （scripts/diff-chart-vs-other.ts），。
//
// ★ （2026-05-08）
// iztro 《Tử Vi》 24 （14  + 6 ），
//  config.brightness 。
// ：0= 1= 2= 3= 4= 5= 6= 7= 8= 9= 10= 11=
// ：Tử Vi、、iztro 、
// ★ （2026-06-11）： setBrightnessSchool('default') ，「」。
//    14 ——（schoolBrightnessTableToIztroFormat） 14 ，
//   ，（：Vũ Khúc/Liêm Trinh/Cự Môn/Phá Quân ）。
const DEFAULT_BRIGHTNESS: Record<string, string[]> = {
    //                                                                   
    // ── Tử Vi ──────────────────────────────────────────
    // Tử Vi： →（：）
    'Tử Vi': ['Miếu','Vượng','Đắc','Vượng','Miếu','Miếu','Vượng','Vượng','Đắc','Vượng','Bình','Miếu'],
    // Thiên Cơ： →、 →（「Thiên Cơ」；《》Thiên Cơ，，）
    'Thiên Cơ': ['Đắc','Vượng','Miếu','Bình','Miếu','Hãm','Đắc','Vượng','Miếu','Bình','Miếu','Hãm'],
    // Thái Dương： →（：）
    'Thái Dương': ['Vượng','Miếu','Vượng','Vượng','Miếu','Đắc','Đắc','Hãm','Bất','Hãm','Hãm','Bất'],
    // Vũ Khúc：iztro  ✓
    // Thiên Đồng： →（：）、 →（：）
    'Thiên Đồng': ['Vượng','Bình','Bình','Miếu','Bất','Bất','Vượng','Bình','Bình','Miếu','Vượng','Bất'],
    // Liêm Trinh：iztro  ✓

    // ── Thiên Phủ ──────────────────────────────────────────
    // Thiên Phủ： →、 →（：）
    'Thiên Phủ': ['Miếu','Đắc','Vượng','Đắc','Vượng','Miếu','Đắc','Vượng','Vượng','Đắc','Miếu','Miếu'],
    // Thái Âm： →、 →（：，，）★ 
    // ★ 2026-06-10 doctrine （「Thái DươngThái Âm」， docs/audits/taiyin-brightness-review.md）：
    //   《··Thái Âm》（quanshu-juan1-source.ts）：「，」
    //   → 'Bất'， 05 ，'Hãm'。
    //   ：、'Bất'（，）；， 05 'Hãm'。
    'Thái Âm': ['Hãm','Hãm','Hãm','Hãm','Hãm','Bất','Lợi','Vượng','Vượng','Miếu','Miếu','Miếu'],
    // Tham Lang：iztro  6 （），， XD1 
    // ★ 2026-06-11 （）：XD1 =（ 3），iztro Brightness ''，'Bình'（ normal ，）
    'Tham Lang': ['Bất','Bình','Đắc','Bình','Bình','Miếu','Bất','Bình','Đắc','Lợi','Bình','Miếu'],
    // Cự Môn：iztro  ✓（，iztro ）
    // Thiên Tướng： →、 →（「Thiên Tướng」；《》Thiên Tướng，「」，「」）
    'Thiên Tướng': ['Miếu','Bình','Đắc','Đắc','Miếu','Đắc','Miếu','Bình','Đắc','Đắc','Miếu','Miếu'],
    // Thiên Lương： →、 →（：）
    'Thiên Lương': ['Miếu','Đắc','Miếu','Hãm','Miếu','Vượng','Hãm','Đắc','Đắc','Hãm','Miếu','Vượng'],
    // Thất Sát： →（：）
    'Thất Sát': ['Miếu','Vượng','Miếu','Bình','Vượng','Miếu','Miếu','Vượng','Miếu','Bình','Vượng','Miếu'],
    // Phá Quân：iztro  ✓

    // ── （）────────────────────────────────────
    // Văn Xương：iztro  ✓
    // Văn Khúc： →、 →（：，）
    'Văn Khúc': ['Bình','Vượng','Miếu','Miếu','Hãm','Vượng','Đắc','Miếu','Hãm','Vượng','Miếu','Miếu'],
    // Hỏa Tinh：iztro  ✓
    // Linh Tinh：iztro Hỏa Tinh！Linh TinhHỏa Tinh ★ 
    //    →、 →、 →、 →（：，，）
    //   ：iztro// ""，
    'Linh Tinh': ['Miếu','Lợi','Đắc','Đắc','Miếu','Đắc','Đắc','Đắc','Miếu','Hãm','Hãm','Hãm'],
    // Kình Dương： →、 →（：，，）
    'Kình Dương': ['','Hãm','Miếu','','Hãm','Miếu','','Vượng','Miếu','','Vượng','Miếu'],
    // Đà La：iztro  ✓

    // ── Vũ Khúc / Liêm Trinh / Cự Môn / Phá Quân ───────────────────────────────
    //  4  iztro 《》，（ iztro  fallback）。
    // ★ 2026-06-11 （ scripts ，）： DEFAULT  14 ，
    //    setBrightnessSchool('default') 、。
    'Vũ Khúc': ['Đắc','Lợi','Miếu','Bình','Vượng','Miếu','Đắc','Lợi','Miếu','Bình','Vượng','Miếu'],
    'Liêm Trinh': ['Miếu','Bình','Lợi','Hãm','Bình','Lợi','Miếu','Bình','Lợi','Hãm','Bình','Lợi'],
    'Cự Môn': ['Miếu','Miếu','Hãm','Vượng','Vượng','Bất','Miếu','Miếu','Hãm','Vượng','Vượng','Bất'],
    'Phá Quân': ['Đắc','Hãm','Vượng','Bình','Miếu','Vượng','Đắc','Hãm','Vượng','Bình','Miếu','Vượng'],
};

//  + （astro.config ）
astro.config({
  yearDivide: 'normal',
  brightness: DEFAULT_BRIGHTNESS,
});

// ─── （2026-05-12，）─────────────────────────
//  = （ + ）
//  =  setBrightnessSchool('qs' | 'xd1' | 'zz' | 'xd2') 
//
// ：astro.config ， generateChart
//        race condition（chart ，）

export type SchoolBrightnessKind = 'default' | BrightnessSchool;

// ★ 2026-06-20 ： SB_[school] 
//   （schoolStarBrightness：+++//），
//    iztro  astro.config （ DEFAULT_BRIGHTNESS  + schoolBrightnessTableToIztroFormat
//   ，）。
// ★ 2026-10-20 default = 《》QS（：，）。
//   ：「 → 」，
//   「 ()」（）；
//   53  QS  53/53 、 XD2  44/53。6-20  XD2 「 27/27」
//   （），。（，）。
let currentBrightSchool: BrightnessSchool = 'QS';

export function setBrightnessSchool(school: SchoolBrightnessKind): void {
  currentBrightSchool = school === 'default' ? 'QS' : school;
}

export type LunarMonthPolicy = 'split' | 'next-month' | 'prev-month' | 'origin-month';

export interface EffectiveLunarDate {
  lunarYear: number;
  lunarMonth: number;
  lunarDay: number;
  isLeapMonth: boolean;
  rawLunarMonth: number;
  rawLunarDay: number;
}

/**
 * Resolve the lunar month used by the chart and all month-based patches.
 * The raw lunar date remains available so callers can keep split behavior on
 * the real leap month while non-split policies use the same effective date.
 */
export function resolveEffectiveLunarDate(
  year: number,
  month: number,
  day: number,
  policy: LunarMonthPolicy = 'prev-month',
): EffectiveLunarDate {
  // ， JavaScript / JSON API ，
  // 。 policy  if/else ，「」
  //  chart.birthInfo.leapMonthPolicy —— hour、
  // ：，。
  if (policy !== 'split' && policy !== 'next-month' && policy !== 'prev-month' && policy !== 'origin-month') {
    throw new RangeError(
      `leapMonth policy must be one of 'split' | 'next-month' | 'prev-month' | 'origin-month'; received ${String(policy)}`,
    );
  }
  const lunar = Solar.fromYmd(year, month, day).getLunar();
  const rawLunarMonth = Number(lunar.getMonth());
  const rawLunarDay = Number(lunar.getDay());
  const isRawLeapMonth = rawLunarMonth < 0;
  const absoluteMonth = Math.abs(rawLunarMonth);

  if (!isRawLeapMonth) {
    return {
      lunarYear: Number(lunar.getYear()),
      lunarMonth: absoluteMonth,
      lunarDay: rawLunarDay,
      isLeapMonth: false,
      rawLunarMonth,
      rawLunarDay,
    };
  }

  let lunarYear = Number(lunar.getYear());
  let lunarMonth = absoluteMonth;
  let isLeapMonth = false;

  if (policy === 'split') {
    // Keep iztro's established split rule: days 1-15 use the prior month,
    // and the second half uses the following month.
    if (rawLunarDay > 15) lunarMonth = absoluteMonth + 1;
  } else if (policy === 'next-month') {
    lunarMonth = absoluteMonth + 1;
  } else if (policy === 'origin-month') {
    isLeapMonth = true;
  }

  if (lunarMonth > 12) {
    lunarMonth = 1;
    lunarYear += 1;
  }

  let lunarDay = rawLunarDay;
  try {
    const monthKey = isLeapMonth ? -lunarMonth : lunarMonth;
    const dayCount = LunarMonth.fromYm(lunarYear, monthKey)?.getDayCount?.();
    if (typeof dayCount === 'number' && dayCount > 0 && lunarDay > dayCount) lunarDay = dayCount;
  } catch { /* ， */ }

  return {
    lunarYear,
    lunarMonth,
    lunarDay,
    isLeapMonth,
    rawLunarMonth,
    rawLunarDay,
  };
}

// ─── （）────────────────────────────────────────
export function getLunarInfo(
  year: number,
  month: number,
  day: number,
  hour?: number,
  policy: LunarMonthPolicy = 'prev-month',
): LunarInfo {
  const solar = Solar.fromYmd(year, month, day);
  const lunar = solar.getLunar();
  const effective = resolveEffectiveLunarDate(year, month, day, policy);
  // lunar-javascript  .d.ts， runtime ， any 
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const lu = lunar as any;
  // Tử Vi（， astro.config:yearDivide='normal' ）
  // ：() getEightChar() /，，Tử Vi""
  const yearStem = STEMS.indexOf(lu.getYearGan());
  const yearBranch = BRANCHES.indexOf(lu.getYearZhi());
  // ★ （///）+ （）
  let fourPillars: [string, string, string, string] | undefined;
  let fourPillarsLunar: [string, string, string, string] | undefined;
  try {
    // ★ 2026-09-01 /：、 getEightChar()（/）。
    //    getYearGanByLiChun()/getMonthGan() 「」、 —— 
    //   ，/（：2004-02-04 Giờ Sửu/，/）。
    //   =2004-02-04 19:56， 2:40 ，。lunar-javascript  getYearGanByLiChun
    //   （），getEightChar 。
    //   「」(index*2 )，Thái Dương；/、。
    //   （/、）， 12 。
    const effHour = (hour !== undefined && hour >= 0 && hour <= 11) ? hour * 2 : 0;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const ec = (Solar as any).fromYmdHms(year, month, day, effHour, 0, 0).getLunar().getEightChar();
    const yearGZ = ec.getYear() as string;    // ：
    const monthGZ = ec.getMonth() as string;  // ： + 
    const dayGZ = `${lu.getDayGan()}${lu.getDayZhi()}`;
    // ： + ； day stem + hour 
    // ：Giờ Tý → ；Giờ Tý → ； → ； → ； → 
    const dayStem = STEMS.indexOf(lu.getDayGan());
    const branchIdx = hour !== undefined && hour >= 0 && hour <= 11 ? hour : 0;
    const timeStemBase = (dayStem % 5) * 2; // Giờ Tý
    const timeStemIdx = (timeStemBase + branchIdx) % 10;
    const timeGZ = `${STEMS[timeStemIdx]}${BRANCHES[branchIdx]}`;
    fourPillars = [yearGZ, monthGZ, dayGZ, timeGZ];

    // ★ （「」）：(，Tử Vi)、
    //   () —— ()、，。
    //   /，。lunar-javascript ，。
    const absM = effective.lunarMonth;
    const yearGZLunar = `${STEMS[yearStem]}${BRANCHES[yearBranch]}`;        // ()
    const monthBranchIdx = (absM + 1) % 12;                                 // →(=)
    const monthStemBase = ((yearStem % 5) * 2 + 2) % 10;                    // ：()
    const monthStemIdx = (monthStemBase + (absM - 1)) % 10;
    const monthGZLunar = `${STEMS[monthStemIdx]}${BRANCHES[monthBranchIdx]}`;
    fourPillarsLunar = [yearGZLunar, monthGZLunar, dayGZ, timeGZ];
  } catch { /* lunar-javascript  */ }

  return {
    lunarYear: effective.lunarYear,
    lunarMonth: effective.lunarMonth,
    lunarDay: effective.lunarDay,
    yearStem: yearStem >= 0 ? yearStem : 0,
    yearBranch: yearBranch >= 0 ? yearBranch : 0,
    isLeapMonth: effective.isLeapMonth,
    fourPillars,
    fourPillarsLunar,
  };
}

// ───  / （）─────────────────────────
const MING_ZHU_TABLE: Record<number, string> = {
  0: 'Tham Lang', 1: 'Cự Môn', 2: 'Lộc Tồn', 3: 'Văn Khúc', 4: 'Liêm Trinh', 5: 'Vũ Khúc',
  6: 'Phá Quân', 7: 'Vũ Khúc', 8: 'Liêm Trinh', 9: 'Văn Khúc', 10: 'Lộc Tồn', 11: 'Cự Môn',
};
const SHEN_ZHU_TABLE: Record<number, string> = {
  0: 'Hỏa Tinh', 6: 'Hỏa Tinh', 1: 'Thiên Tướng', 7: 'Thiên Tướng',
  2: 'Thiên Lương', 8: 'Thiên Lương', 3: 'Thiên Đồng', 9: 'Thiên Đồng',
  4: 'Văn Xương', 10: 'Văn Xương', 5: 'Thiên Cơ', 11: 'Thiên Cơ',
};
export function calcMingZhu(branch: number): string { return MING_ZHU_TABLE[branch] ?? ''; }
export function calcShenZhu(branch: number): string { return SHEN_ZHU_TABLE[branch] ?? ''; }
export function calcYinYangGender(yearStem: number, gender: 'male' | 'female'): string {
  return `${yearStem % 2 === 0 ? '阳' : '阴'}${gender === 'male' ? '男' : '女'}`;
}

// ───  ────────────────────────────────────────────────────
const BRIGHTNESS_ZH_TO_VI: Record<string, import('./types').StarBrightness> = {
  '庙':'Miếu','旺':'Vượng','得':'Đắc','利':'Lợi','平':'Bình','不':'Bất','陷':'Hãm',
};
function mapBrightness(b?: string): 'bright' | 'normal' | 'dim' {
  const v = b ? BRIGHTNESS_ZH_TO_VI[b] || b : undefined;
  if (!v) return 'normal';
  if (v === 'Miếu' || v === 'Vượng') return 'bright';
  if (v === 'Hãm' || v === 'Bất' || v === 'Hãm nặng') return 'dim';
  return 'normal';
}
function extractRawBrightness(b?: string): import('./types').StarBrightness | undefined {
  if (!b) return undefined;
  return BRIGHTNESS_ZH_TO_VI[b] || (['Miếu','Vượng','Đắc','Lợi','Bình','Bất','Hãm','Hãm nặng','Địa'].includes(b as any) ? b as any : undefined);
}

// ───  ────────────────────────────────────────────────
const SHA_STARS = new Set(['Kình Dương', 'Đà La', 'Hỏa Tinh', 'Linh Tinh', 'Địa Không', 'Địa Kiếp',
  'Thiên Không', 'Tuần Không', '副旬', '截路', 'Tiệt Không', '副截', 'Đại Hao', 'Thiên Sứ', 'Thiên Thương',
  // ★ （，）
  'Thiên Hình', 'Thiên Khốc', 'Thiên Hư', 'Thiên Nguyệt', 'Âm Sát', 'Phi Liêm', '空亡',
  'Cô Thần', 'Quả Tú']);
const LUCKY_STARS = new Set(['Văn Xương', 'Văn Khúc', 'Tả Phụ', 'Hữu Bật', 'Thiên Khôi', 'Thiên Việt',
  'Lộc Tồn', 'Thiên Mã', 'Thiên Quan', 'Thiên Phúc', 'Thiên Tài', 'Thiên Thọ', 'Tam Đài', 'Bát Tọa', 'Ân Quang',
  'Thiên Quý', 'Đài Phụ', 'Long Trì', 'Phượng Các', 'Hồng Loan', 'Thiên Hỷ',
  // ★ ：
  'Giải Thần', 'Thiên Đức', 'Nguyệt Đức', '年解', 'Thiên Vu', 'Hoa Cái', 'Phong Cáo']);

function mapStarType(starName: string, iztroType: string): Star['type'] {
  if (SHA_STARS.has(starName)) return 'sha';
  if (LUCKY_STARS.has(starName)) return 'lucky';
  const t = (iztroType ?? '').toLowerCase();
  if (t === '主星' || t === 'major') return 'major';
  if (t === '煞星' || t === 'tough') return 'sha';
  if (t === '吉星' || t === 'soft' || t === 'Lộc Tồn' || t === 'Thiên Mã') return 'lucky';
  return 'minor';
}

// ───  →  ──────────────────────────────────────────
function parseWuxingJu(name: string): number {
  if (name.includes('二')) return 2;
  if (name.includes('三')) return 3;
  if (name.includes('四')) return 4;
  if (name.includes('五')) return 5;
  if (name.includes('六')) return 6;
  return 3;
}

// ─── ： ────────────────────────────────────────────
// ─────────────────────────────────────────────────────────────────────────
// Thiên KhôiThiên Việt · (KY1)
//
// (2026-05-30):(, docs/school-parity-report.md)。
//  10 【】 iztro :
//      = Thiên Khôi / Thiên Việt;iztro() = Thiên Khôi / Thiên Việt。
// ⚠️ 「 = 」()。
//    ,「」。 9  iztro 。
// : generateChart  applySchoolKuiyue(...)  iztro 。
// ─────────────────────────────────────────────────────────────────────────
function relocateStar(palaces: Palace[], name: string, targetBranch: number): void {
  let moved: Star | undefined;
  for (const p of palaces) {
    const i = p.stars.findIndex((s) => s.name === name);
    if (i >= 0) {
      if (p.branch === targetBranch) return; // ,
      moved = p.stars[i];
      p.stars.splice(i, 1);
      break;
    }
  }
  if (!moved) return;
  const target = palaces.find((p) => p.branch === targetBranch);
  if (target) {
    target.stars.push(moved);
    // ★ 2026-06-20 Thiên KhôiThiên Việt（ KY1）, iztro （）。。
    const rb = schoolStarBrightness(moved.name, targetBranch, currentBrightSchool);
    moved.brightnessRaw = extractRawBrightness(rb);
    moved.brightness = rb ? mapBrightness(rb) : undefined;
  }
}

function applySchoolKuiyue(palaces: Palace[], yearStemCn: string): void {
  const gan = STEMS.indexOf(yearStemCn); // =0 … =9
  if (gan < 0) return;
  const row = SCHOOL_AX.KY_ARR1[gan + 1]; // KY 「=1」;
  if (!row) return;
  relocateStar(palaces, 'Thiên Khôi', row[0] - 1); // (=1) → BRANCHES (=0)
  relocateStar(palaces, 'Thiên Việt', row[1] - 1);
}

/**
 * 「Đại Hao」（，Bác Sĩ）。
 * 2026-08-14 ：+1，−1。
 * =0 （）。
 */
export function schoolDahaoBranch(yearBranch: number): number {
  const suiPo = (yearBranch + 6) % 12;
  return yearBranch % 2 === 0 ? (suiPo + 1) % 12 : (suiPo + 11) % 12;
}

function pushNatalStar(palaces: Palace[], branch: number, name: string): void {
  const target = palaces.find((p) => p.branch === branch);
  if (!target || target.stars.some((s) => s.name === name)) return;
  const rb = schoolStarBrightness(name, branch, currentBrightSchool);
  target.stars.push({
    name,
    type: mapStarType(name, ''),
    brightness: rb ? mapBrightness(rb) : undefined,
    brightnessRaw: extractRawBrightness(rb),
  });
}

function applySchoolDahao(palaces: Palace[], yearBranch: number): void {
  pushNatalStar(palaces, schoolDahaoBranch(yearBranch), 'Đại Hao');
}

/**
 * Tiệt Không/。
 * 、、、、（iztro ）。
 * Tiệt Không、；。iztro =、=，。
 * 2026-08-14 ：Tiệt Không/，Tiệt Không/，Tiệt Không/。
 */
function applySchoolJiekong(palaces: Palace[], yearStem: number): void {
  for (const p of palaces) {
    for (const s of p.stars) {
      if (s.name === '截路') s.name = 'Tiệt Không';
      else if (s.name === '空亡') s.name = '副截';
      else continue;
      // ★ 2026-10-20 ：iztro ，（、 return）
      //   Tiệt Không / ，（： Tiệt Không=、=）。。
      const rb = schoolStarBrightness(s.name, p.branch, currentBrightSchool);
      s.brightness = rb ? mapBrightness(rb) : undefined;
      s.brightnessRaw = extractRawBrightness(rb);
    }
  }
  if (yearStem % 2 === 0) return;
  const jie = palaces.find((p) => p.stars.some((s) => s.name === 'Tiệt Không'));
  const fu = palaces.find((p) => p.stars.some((s) => s.name === '副截'));
  if (!jie || !fu || jie === fu) return;
  const jieStar = jie.stars.find((s) => s.name === 'Tiệt Không');
  const fuStar = fu.stars.find((s) => s.name === '副截');
  if (!jieStar || !fuStar) return;
  jie.stars = jie.stars.filter((s) => s !== jieStar);
  fu.stars = fu.stars.filter((s) => s !== fuStar);
  const rbJ = schoolStarBrightness('Tiệt Không', fu.branch, currentBrightSchool);
  const rbF = schoolStarBrightness('副截', jie.branch, currentBrightSchool);
  jieStar.brightness = rbJ ? mapBrightness(rbJ) : undefined;
  jieStar.brightnessRaw = extractRawBrightness(rbJ);
  fuStar.brightness = rbF ? mapBrightness(rbF) : undefined;
  fuStar.brightnessRaw = extractRawBrightness(rbF);
  fu.stars.push(jieStar);
  jie.stars.push(fuStar);
}

/** Tuần Không（/////）。：Tuần Không+1、−1。 */
function applySchoolFuxun(palaces: Palace[]): void {
  const xun = palaces.find((p) => p.stars.some((s) => s.name === 'Tuần Không'));
  if (!xun) return;
  const fu = xun.branch % 2 === 0 ? (xun.branch + 1) % 12 : (xun.branch + 11) % 12;
  pushNatalStar(palaces, fu, '副旬');
}

export function generateChart(
  birthInfo: BirthInfo,
  opts?: { leapMonth?: LunarMonthPolicy },
): ZiweiChart {
  const { year, month, day, hour, gender } = birthInfo;
  if (!Number.isInteger(hour) || hour < 0 || hour > 11) {
    throw new RangeError(`hour must be an integer branch index from 0 to 11; received ${hour}`);
  }
  // gender （JS / JSON ），，
  //  'male' 「」。
  if (gender !== 'male' && gender !== 'female') {
    throw new RangeError(`gender must be 'male' or 'female'; received ${String(gender)}`);
  }
  // ：2  30 、 2  29 、4  31 ，
  // iztro ，。
  const probe = new Date(Date.UTC(year, month - 1, day));
  if (
    !Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day) ||
    probe.getUTCFullYear() !== year || probe.getUTCMonth() !== month - 1 || probe.getUTCDate() !== day
  ) {
    throw new RangeError(`solar date does not exist: ${year}-${month}-${day}`);
  }
  const iztroGender = gender === 'male' ? '男' : '女';

  // （： /  / ）
  //  = DEFAULT_LEAP_MONTH（2026-09-05  split：「」，150 ； next-month）
  //  split ， byLunar； bySolar， split 
  const leapMode = opts?.leapMonth ?? DEFAULT_LEAP_MONTH;
  const effectiveLunar = resolveEffectiveLunarDate(year, month, day, leapMode);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let astrolabe: any;

  if (leapMode !== 'split' && effectiveLunar.rawLunarMonth < 0) {
      //  → 
      const lunarDateStr = `${effectiveLunar.lunarYear}-${effectiveLunar.lunarMonth}-${effectiveLunar.lunarDay}`;
      astrolabe = astro.byLunar(
        lunarDateStr,
        hour,
        iztroGender,
        effectiveLunar.isLeapMonth,
        false,
        'zh-CN',
      );
  } else {
    //  split ： bySolar， iztro 
    astrolabe = astro.bySolar(`${year}-${month}-${day}`, hour, iztroGender, true, 'zh-CN');
  }

  //  chart.birthInfo ， helper 。
  const chartBirthInfo = {
    ...birthInfo,
    leapMonthPolicy: leapMode,
  } as BirthInfo & { leapMonthPolicy: LunarMonthPolicy };

  // ──  ──
  const PALACE_ZH_TO_VI: Record<string,string> = {
    '命宫':'Mệnh Cung','兄弟':'Huynh Đệ Cung','夫妻':'Phu Thê Cung','子女':'Tử Nữ Cung','财帛':'Tài Bạch Cung','疾厄':'Tật Ách Cung',
    '迁移':'Thiên Di Cung','仆役':'Nô Bộc Cung','交友':'Nô Bộc Cung','官禄':'Quan Lộc Cung','田宅':'Điền Trạch Cung','福德':'Phúc Đức Cung','父母':'Phụ Mẫu Cung',
  };
  const STAR_ZH_TO_VI: Record<string,string> = {
    '紫微':'Tử Vi','天机':'Thiên Cơ','太阳':'Thái Dương','武曲':'Vũ Khúc','天同':'Thiên Đồng','廉贞':'Liêm Trinh','天府':'Thiên Phủ','太阴':'Thái Âm','贪狼':'Tham Lang','巨门':'Cự Môn','天相':'Thiên Tướng','天梁':'Thiên Lương','七杀':'Thất Sát','破军':'Phá Quân',
    '左辅':'Tả Phụ','右弼':'Hữu Bật','文昌':'Văn Xương','文曲':'Văn Khúc','天魁':'Thiên Khôi','天钺':'Thiên Việt','禄存':'Lộc Tồn','擎羊':'Kình Dương','陀罗':'Đà La','火星':'Hỏa Tinh','铃星':'Linh Tinh','地空':'Địa Không','地劫':'Địa Kiếp','天马':'Thiên Mã',
    '红鸾':'Hồng Loan','天喜':'Thiên Hỷ','天刑':'Thiên Hình','天姚':'Thiên Diêu','孤辰':'Cô Thần','寡宿':'Quả Tú','龙池':'Long Trì','凤阁':'Phượng Các','天德':'Thiên Đức','月德':'Nguyệt Đức','截空':'Tiệt Không','旬空':'Tuần Không','天空':'Thiên Không','天哭':'Thiên Khốc','天虚':'Thiên Hư','破碎':'Phá Toái',
    '台辅':'Đài Phụ','封诰':'Phong Cáo','天福':'Thiên Phúc','天官':'Thiên Quan','天寿':'Thiên Thọ','三台':'Tam Đài','八座':'Bát Tọa','恩光':'Ân Quang','天贵':'Thiên Quý','天才':'Thiên Tài','解神':'Giải Thần','天巫':'Thiên Vu','天月':'Thiên Nguyệt','阴煞':'Âm Sát','蜚廉':'Phi Liêm','华盖':'Hoa Cái','咸池':'Hàm Trì','大耗':'Đại Hao','天伤':'Thiên Thương','天使':'Thiên Sứ',
    '博士':'Bác Sĩ','力士':'Lực Sĩ','青龙':'Thanh Long','小耗':'Tiểu Hao','将军':'Tướng Quân','奏书':'Tấu Thư','飞廉':'Phi Liêm','喜神':'Hỷ Thần','病符':'Bệnh Phù','伏兵':'Phục Binh','官府':'Quan Phủ','龙德':'Long Đức','截路':'Tiệt Lộ','空亡':'Không Vong','旬中':'Tuần Trung',
  };
  const SIHUA_ZH_TO_VI: Record<string, Star['siHua']> = {'禄':'Lộc','权':'Quyền','科':'Khoa','忌':'Kỵ'};
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const palaces: Palace[] = astrolabe.palaces.map((p: any) => {
    const BRANCH_ZH=['子','丑','寅','卯','辰','巳','午','未','申','酉','戌','亥'];
    const branch = BRANCH_ZH.indexOf(p.earthlyBranch as string);
    const STEM_ZH=['甲','乙','丙','丁','戊','己','庚','辛','壬','癸'];
    const stem   = STEM_ZH.indexOf(p.heavenlyStem as string);

    // ： +  + 
    const allStars: Star[] = [
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      ...(p.majorStars ?? []).map((s: any) => {
        // ★ 2026-06-20 : SB_[currentBrightSchool] (), iztro/
        const rb = schoolStarBrightness(s.name as string, branch, currentBrightSchool);
        return {
          name:          STAR_ZH_TO_VI[s.name as string] || (s.name as string),
          type:          'major' as const,
          brightness:    rb ? mapBrightness(rb) : undefined,
          brightnessRaw: extractRawBrightness(rb),
          siHua:         SIHUA_ZH_TO_VI[s.mutagen as string] || undefined,
        };
      }),
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      ...(p.minorStars ?? []).map((s: any) => {
        // ★ 2026-06-20 (Tả PhụHữu BậtThiên KhôiThiên ViệtLộc TồnThiên Mã) + ()  SB (/)
        const rb = schoolStarBrightness(s.name as string, branch, currentBrightSchool);
        return {
          name:          STAR_ZH_TO_VI[s.name as string] || (s.name as string),
          type:          mapStarType(s.name as string, s.type as string),
          brightness:    rb ? mapBrightness(rb) : undefined,
          brightnessRaw: extractRawBrightness(rb),
          siHua:         SIHUA_ZH_TO_VI[s.mutagen as string] || undefined,
        };
      }),
      // ★  adjectiveStars  type='minor'， mapStarType，
      //   Hồng Loan/Thiên Hỷ（lucky）、Thiên Hình/Thiên Khốc（sha）。，
      //    lucky / sha / minor ，UI 
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      ...(p.adjectiveStars ?? []).map((s: any) => {
        // ★ 2026-06-20 ： = SB  ID（SCHOOL_STAR_ID_TO_NAME ），
        //    iztro（）， 24/24 。 → undefined（，）。
        const rb = schoolStarBrightness(s.name as string, branch, currentBrightSchool);
        return {
          name:          STAR_ZH_TO_VI[s.name as string] || (s.name as string),
          type:          mapStarType(s.name as string, (s.type as string) ?? ''),
          brightness:    rb ? mapBrightness(rb) : undefined,
          brightnessRaw: extractRawBrightness(rb),
          siHua:         SIHUA_ZH_TO_VI[s.mutagen as string] || undefined,
        };
      }),
    ];

    // ★ 2026-06-20 ：「12/12」
    //   （@、Long Đức@），iztro  jiangqian12/suiqian12 ，
    //    major/minor/adjective  → 。（，）。
    //   Đại Hao12（iztro Đại Hao=，）， applySchoolDahao。
    for (const sname of [p.suiqian12, p.jiangqian12] as (string | undefined)[]) {
      if (sname === '劫煞' || sname === 'Long Đức') {
        allStars.push({ name: sname, type: mapStarType(sname, '') });
      }
    }

    const range = p.decadal?.range;
    return {
      branch:        branch >= 0 ? branch : 0,
      stem:          stem >= 0 ? stem : 0,
      name:          PALACE_ZH_TO_VI[p.name as string] || (p.name as string),
      stars:         allStars,
      daXianAge:     range ? [range[0], range[1]] as [number, number] : undefined,
      isMingGong:    (PALACE_ZH_TO_VI[p.name as string] || p.name) === 'Mệnh Cung',
      isShenGong:    p.isBodyPalace ?? false,
      isCurrentDaXian: false,
    };
  });

  // ★ Thiên KhôiThiên Việt(KY1)—— 2026-05-30,()
  const yearStemCn = (astrolabe.rawDates?.chineseDate?.yearly?.[0]) as string | undefined;
  if (yearStemCn) applySchoolKuiyue(palaces, yearStemCn);

  // ──  &  ──
  // ★  iztro horoscope.age.nominalAge（， daXianAge ）
  //  `currentYear - year` （ 1）， → 
  // "，"。 iztro 。
  let currentAge: number;
  try {
    const horo = (astrolabe as unknown as { horoscope: () => { age: { nominalAge: number } } }).horoscope();
    currentAge = horo.age.nominalAge;
  } catch {
    // fallback：iztro 
    currentAge = new Date().getFullYear() - year + 1;
  }

  palaces.forEach(p => {
    if (p.daXianAge && currentAge >= p.daXianAge[0] && currentAge <= p.daXianAge[1]) {
      p.isCurrentDaXian = true;
    }
  });

  // ── （codex P0：）──
  palaces.forEach(p => {
    p.oppositeBranch = (p.branch + 6) % 12;
    const mainStars = p.stars.filter(s => s.type === 'major');
    p.isEmpty = mainStars.length === 0;
    if (p.isEmpty) {
      const oppPalace = palaces.find(q => q.branch === p.oppositeBranch);
      if (oppPalace) {
        p.borrowedFromBranch = oppPalace.branch;
        p.borrowedFromName = oppPalace.name;
        p.borrowedStars = oppPalace.stars.filter(s => s.type === 'major').map(s => s.name);
      }
    }
  });

  // ──  ──
  const BRANCH_ZH_ALL=['子','丑','寅','卯','辰','巳','午','未','申','酉','戌','亥'];
  const mingGongBranch = BRANCH_ZH_ALL.indexOf(astrolabe.earthlyBranchOfSoulPalace as string);
  const shenGongBranch = BRANCH_ZH_ALL.indexOf(astrolabe.earthlyBranchOfBodyPalace as string);
  const JU_ZH_TO_VI: Record<string,string>={'水二局':'Thủy Nhị Cục','木三局':'Mộc Tam Cục','金四局':'Kim Tứ Cục','土五局':'Thổ Ngũ Cục','火六局':'Hỏa Lục Cục'};
  const wuxingJuNameRaw = astrolabe.fiveElementsClass as string;
  const wuxingJuName   = JU_ZH_TO_VI[wuxingJuNameRaw] || wuxingJuNameRaw;
  const wuxingJu       = parseWuxingJu(wuxingJuNameRaw);

  // ── Tử Vi ──
  const ziweiPalace = palaces.find(p => p.stars.some(s => s.name === 'Tử Vi' && s.type === 'major'));
  const ziweiPos    = ziweiPalace?.branch ?? 0;

  // ── （《》：，）──
  //  daXians[].siHua / stemIndex / stemName（）
  const daXians: DaXian[] = palaces
    .filter(p => p.daXianAge)
    .sort((a, b) => a.daXianAge![0] - b.daXianAge![0])
    .map(p => ({
      startAge:    p.daXianAge![0],
      endAge:      p.daXianAge![1],
      palaceBranch: p.branch,
      palaceName:   p.name,
    }));

  // （）

  const currentDaXianIndex = daXians.findIndex(
    dx => currentAge >= dx.startAge && currentAge <= dx.endAge,
  );

  // ── （）──
  const lunarInfo = getLunarInfo(year, month, day, hour, leapMode);

  // ★ 2026-08-14 ：Tiệt Không/ + Đại Hao + Tuần Không
  applySchoolJiekong(palaces, lunarInfo.yearStem);
  applySchoolDahao(palaces, lunarInfo.yearBranch);
  applySchoolFuxun(palaces);

  // ──  /  /  ──
  const mingZhu = calcMingZhu(mingGongBranch >= 0 ? mingGongBranch : 0);
  const shenZhu = calcShenZhu(lunarInfo.yearBranch);
  const yinYangGender = calcYinYangGender(lunarInfo.yearStem, gender);

  return {
    birthInfo: chartBirthInfo,
    lunarInfo,
    mingGongBranch: mingGongBranch >= 0 ? mingGongBranch : 0,
    shenGongBranch: shenGongBranch >= 0 ? shenGongBranch : 0,
    wuxingJu,
    wuxingJuName,
    ziweiPos,
    palaces,
    daXians,
    currentAge,
    currentDaXianIndex,
    mingZhu,
    shenZhu,
    yinYangGender,
  };
}
