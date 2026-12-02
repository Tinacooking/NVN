/**
 *  — 9  +  + 
 *
 * ：（ docs/school-alignment.md）
 *
 *  chart ，
 */

import type { BrightnessSchool } from './school-data';

// ─── 9  ───────────────────────────────────────────────────────

/** 1. 14  */
export type BrightnessSchoolOption = 'default' | BrightnessSchool;

/** 2. （5 ）*/
export type GengYearSihua =
  | 'GYWYT'   // （， iztro ）
  | 'GYWTY'   // （）
  | 'GYWFT'   // 
  | 'GYWFX'   // 
  | 'GYWTX';  // 

/** 3. Thiên Mã */
export type TianmaSchool = 'year-branch' | 'month-branch';

/** 4. Thiên Không */
export type TiankongSchool = 'normal' | 'shun-jia-shi';

/** 5. Tiệt KhôngTuần Không */
export type JiekongSchool = 'single' | 'double' | 'zhanyan';

/** 6.  */
export type KuiyueSchool = 'qs1' | 'qs2' | 'zhong-yiming' | 'network';

/** 7. Thiên SứThiên Thương */
export type TianshiTianshangSchool = 'normal' | 'zhongzhou';

/** 8.  */
export type ChangshengSchool = 'yin-yang-shun-ni' | 'shui-tu' | 'huo-tu';

/** 9. Giờ Tý */
export type LateZishi =
  | 'next-day'           // （ + ）
  | 'current-day'        // （）
  | 'all-current'        // （）
  | 'day-cur-time-next'; // （）

/** 10. （：）*/
export type LeapMonth =
  | 'split'         // （ 15 ， 15 ）— ★ = 「」（2026-09-05 150 ：9 ）
  | 'next-month'    // （：）
  | 'prev-month'    // （）— 「」； 2.6 ，
  | 'origin-month'; // （，iztro fixLeap=false）

// ───  ──────────────────────────────────────────────────────

export interface SchoolConfig {
  brightnessSchool: BrightnessSchoolOption;
  gengYearSihua: GengYearSihua;
  tianmaSchool: TianmaSchool;
  tiankongSchool: TiankongSchool;
  jiekongSchool: JiekongSchool;
  kuiyueSchool: KuiyueSchool;
  tianshiTianshang: TianshiTianshangSchool;
  changshengSchool: ChangshengSchool;
  lateZishi: LateZishi;
  leapMonth: LeapMonth;
}

/**  = （++ ；=）*/
/**
 * ★ 2026-09-05  prev-month → split：150 ， 100  0 ，
 *  9 ——「」(split)，Metis ； split 。
 *  2026-09-05 。algorithm / school-patches / yunxian-palace ，。
 */
export const DEFAULT_LEAP_MONTH: LeapMonth = 'split';

/** ，（ policy  RangeError，）。 */
const LEAP_MONTH_VALUES: readonly LeapMonth[] = ['split', 'prev-month', 'next-month', 'origin-month'];

export const SCHOOL_DEFAULT_CONFIG: SchoolConfig = {
  brightnessSchool: 'default',           // = 《》（algorithm.ts  'default'  QS ，，10-20 ）
  gengYearSihua: 'GYWYT',                // 
  tianmaSchool: 'year-branch',           // 
  tiankongSchool: 'normal',              // 
  jiekongSchool: 'double',               // 
  kuiyueSchool: 'qs1',                   // 1
  tianshiTianshang: 'normal',            // 
  changshengSchool: 'yin-yang-shun-ni',  // 
  lateZishi: 'next-day',                 // 
  leapMonth: DEFAULT_LEAP_MONTH,         // （「」，150 ）
};

// ─── localStorage  key ───────────────────────────────────────────
export const SCHOOL_CONFIG_LS_KEY = 'ziwei-school-config-v1';
/** 2026-09-05  prev-month→split （ loadSchoolConfig） */
export const SCHOOL_LEAP_MIGRATED_KEY = 'ziwei-school-leap-split-migrated';

/**
 * ★ 2026-10-20 ： `ziwei-<>-config-v1` / `ziwei-<>-leap-split-migrated`。
 * ，（ brightnessSchool ）、；，。
 */
function migrateLegacyKeys(): void {
  try {
    const keys: string[] = [];
    for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k) keys.push(k); }
    if (localStorage.getItem(SCHOOL_CONFIG_LS_KEY) === null) {
      for (const k of keys) {
        if (k === SCHOOL_CONFIG_LS_KEY || !/^ziwei-[a-z]+-config-v1$/.test(k)) continue;
        const raw = localStorage.getItem(k);
        let parsed: unknown = null;
        try { parsed = raw ? JSON.parse(raw) : null; } catch { /*  */ }
        if (!parsed || typeof parsed !== 'object' || !('brightnessSchool' in parsed)) continue;
        localStorage.setItem(SCHOOL_CONFIG_LS_KEY, raw as string);
        localStorage.removeItem(k);
        break;
      }
    }
    for (const k of keys) {
      if (k === SCHOOL_LEAP_MIGRATED_KEY || !/^ziwei-[a-z]+-leap-split-migrated$/.test(k)) continue;
      if (localStorage.getItem(SCHOOL_LEAP_MIGRATED_KEY) === null) localStorage.setItem(SCHOOL_LEAP_MIGRATED_KEY, localStorage.getItem(k) ?? '1');
      localStorage.removeItem(k);
    }
  } catch { /* localStorage ： */ }
}

/**
 *  localStorage （ fallback ）
 * ，
 */
export function loadSchoolConfig(): SchoolConfig {
  if (typeof window === 'undefined') return SCHOOL_DEFAULT_CONFIG;
  migrateLegacyKeys();
  try {
    const raw = localStorage.getItem(SCHOOL_CONFIG_LS_KEY);
    if (!raw) return SCHOOL_DEFAULT_CONFIG;
    const parsed = JSON.parse(raw) as Partial<SchoolConfig>;
    // ★ 2026-09-05 ： prev-month  localStorage （），「」「」；
    //   「」， →  split，（）， prev-month 
    if (parsed.leapMonth === 'prev-month' && !localStorage.getItem(SCHOOL_LEAP_MIGRATED_KEY)) {
      parsed.leapMonth = DEFAULT_LEAP_MONTH;
      try { localStorage.setItem(SCHOOL_LEAP_MIGRATED_KEY, '1'); localStorage.setItem(SCHOOL_CONFIG_LS_KEY, JSON.stringify({ ...SCHOOL_DEFAULT_CONFIG, ...parsed })); } catch { /* noop */ }
    }
    return normalizeBrightness({ ...SCHOOL_DEFAULT_CONFIG, ...parsed });
  } catch {
    return SCHOOL_DEFAULT_CONFIG;
  }
}

/**
 * ★ 2026-10-18 （：，）。
 * ★ 2026-10-20 《》（， algorithm.ts setBrightnessSchool），：
 *    QS（、 bs=QS），「《》（）」；
 *   XD2 ——「 v2」，。
 *   10-18  10-20  'default'  XD2 ，（：）。
 */
function normalizeBrightness(cfg: SchoolConfig): SchoolConfig {
  return cfg.brightnessSchool === 'QS' ? { ...cfg, brightnessSchool: 'default' } : cfg;
}

/**  localStorage */
export function saveSchoolConfig(cfg: SchoolConfig): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(SCHOOL_CONFIG_LS_KEY, JSON.stringify(cfg));
  } catch { /* localStorage  */ }
}

/**  */
export function resetSchoolConfig(): void {
  if (typeof window === 'undefined') return;
  try { localStorage.removeItem(SCHOOL_CONFIG_LS_KEY); } catch { /* noop */ }
}

// ───  → URL query （）────────────────────

/**
 *  URL  key  —  configToParams ，10  10  key。
 *
 * ★ 2026-06-12 「」：chart  key 
 *   「URL 」， 'lm'（）—— next-month ，
 *    ?lm=next-month 、。
 *   ；configToParams 。
 */
export const SCHOOL_PARAM_KEYS = ['bs', 'gys', 'tm', 'tk', 'jk', 'ky', 'tst', 'cs', 'lz', 'lm'] as const;

/** SchoolConfig → URL params（：?bs=qs&sh=GYWTY...）*/
export function configToParams(cfg: SchoolConfig): Record<string, string> {
  const out: Record<string, string> = {};
  if (cfg.brightnessSchool !== 'default') out.bs = cfg.brightnessSchool;
  if (cfg.gengYearSihua !== 'GYWYT') out.gys = cfg.gengYearSihua;
  if (cfg.tianmaSchool !== 'year-branch') out.tm = cfg.tianmaSchool;
  if (cfg.tiankongSchool !== 'normal') out.tk = cfg.tiankongSchool;
  if (cfg.jiekongSchool !== 'double') out.jk = cfg.jiekongSchool;
  if (cfg.kuiyueSchool !== 'qs1') out.ky = cfg.kuiyueSchool;
  if (cfg.tianshiTianshang !== 'normal') out.tst = cfg.tianshiTianshang;
  if (cfg.changshengSchool !== 'yin-yang-shun-ni') out.cs = cfg.changshengSchool;
  if (cfg.lateZishi !== 'next-day') out.lz = cfg.lateZishi;
  if (cfg.leapMonth !== DEFAULT_LEAP_MONTH) out.lm = cfg.leapMonth;   //  lm ， split （）
  return out;
}

/** URLSearchParams → SchoolConfig（）*/
export function paramsToConfig(params: URLSearchParams): SchoolConfig {
  return normalizeBrightness({
    brightnessSchool: (params.get('bs') as BrightnessSchoolOption) || SCHOOL_DEFAULT_CONFIG.brightnessSchool,
    gengYearSihua: (params.get('gys') as GengYearSihua) || SCHOOL_DEFAULT_CONFIG.gengYearSihua,
    tianmaSchool: (params.get('tm') as TianmaSchool) || SCHOOL_DEFAULT_CONFIG.tianmaSchool,
    tiankongSchool: (params.get('tk') as TiankongSchool) || SCHOOL_DEFAULT_CONFIG.tiankongSchool,
    jiekongSchool: (params.get('jk') as JiekongSchool) || SCHOOL_DEFAULT_CONFIG.jiekongSchool,
    kuiyueSchool: (params.get('ky') as KuiyueSchool) || SCHOOL_DEFAULT_CONFIG.kuiyueSchool,
    tianshiTianshang: (params.get('tst') as TianshiTianshangSchool) || SCHOOL_DEFAULT_CONFIG.tianshiTianshang,
    changshengSchool: (params.get('cs') as ChangshengSchool) || SCHOOL_DEFAULT_CONFIG.changshengSchool,
    lateZishi: (params.get('lz') as LateZishi) || SCHOOL_DEFAULT_CONFIG.lateZishi,
    //  lm （/ URL）； policy 
    // RangeError，，，。
    leapMonth: LEAP_MONTH_VALUES.includes(params.get('lm') as LeapMonth)
      ? (params.get('lm') as LeapMonth)
      : SCHOOL_DEFAULT_CONFIG.leapMonth,
  });
}

// ─── UI ： +  ──────────────────────────

export const SCHOOL_OPTIONS = {
  // ★ 2026-06-17 ():【】, desc 「 · xxx」
  brightnessSchool: [
    // ★ 10-20  = 《》（「」）， QS ， QS
    { value: 'default', label: '《斗数全书》派', desc: '默认 · 与主流排盘软件默认一致' },
    { value: 'XD2', label: '现代修正 v2', desc: '现代修订亮度表（第二版）' },
    { value: 'XD1', label: '现代修正 v1', desc: '现代修订亮度表（第一版）' },
    { value: 'ZZ', label: '中州派', desc: '中州派理论' },
  ],
  gengYearSihua: [
    { value: 'GYWYT', label: '阳武阴同', desc: '默认 · 与 iztro / 主流一致' },
    { value: 'GYWTY', label: '阳武同阴', desc: '科忌互换说' },
    { value: 'GYWFT', label: '阳武府同' },
    { value: 'GYWFX', label: '阳武府相' },
    { value: 'GYWTX', label: '阳武同相' },
  ],
  tianmaSchool: [
    { value: 'year-branch', label: '依据年支', desc: '默认 · 年支起Thiên Mã' },
    { value: 'month-branch', label: '依据月支' },
  ],
  tiankongSchool: [
    { value: 'normal', label: '常规排法', desc: '默认 · 常规起Thiên Không' },
    { value: 'shun-jia-shi', label: '顺加生时' },
  ],
  jiekongSchool: [
    { value: 'double', label: '正副双星', desc: '默认 · 正副双星并用' },
    { value: 'single', label: '常规单星' },
    { value: 'zhanyan', label: '占验派' },
  ],
  kuiyueSchool: [
    { value: 'qs1', label: '《斗数全书》理解 1', desc: '默认 · 全书歌诀理解一' },
    { value: 'qs2', label: '《斗数全书》理解 2', desc: '差异仅在庚辛壬癸年生人' },
    { value: 'zhong-yiming', label: '钟义明先生书籍排法' },
    { value: 'network', label: '网络流传排法' },
  ],
  tianshiTianshang: [
    { value: 'normal', label: '常规排法', desc: '默认 · 身宫 ±5 位' },
    { value: 'zhongzhou', label: '中州派排法', desc: '生月奇偶 × 性别 交换' },
  ],
  changshengSchool: [
    { value: 'yin-yang-shun-ni', label: '区分阴阳顺逆', desc: '默认 · 阴阳顺逆起长生' },
    { value: 'shui-tu', label: '水土共长生', desc: '土五局起点 = 水二局起点 (申)' },
    { value: 'huo-tu', label: '火土共长生', desc: '土五局起点 = 火六局起点 (寅)' },
  ],
  lateZishi: [
    { value: 'next-day', label: '视为次日', desc: '默认 · 主流做法' },
    { value: 'current-day', label: '视为当日', desc: '倪师派' },
    { value: 'all-current', label: '日柱当日 / 时柱当日（八字）' },
    { value: 'day-cur-time-next', label: '日柱当日 / 时柱次日（八字）' },
  ],
  // ★ 2026-06-17 :；「Thiên Cơ」()
  // ★ 2026-09-05 ：「」，150 
  leapMonth: [
    { value: 'split', label: '视为分半', desc: '默认 · 「月中分界」，与主流排盘软件默认一致（前 15 天归本月 / 后 15 天归下月，150 组对照盘验证）' },
    { value: 'prev-month', label: '视为本月', desc: '闰四月整月当四月普通月排' },
    { value: 'next-month', label: '视为下月', desc: '倪师派（闰四月整月当五月排）' },
    { value: 'origin-month', label: '保持闰月', desc: '不调整，闰四月仍标闰月' },
  ],
} as const;

/** 10 （ UI ）*/
export const SCHOOL_LABELS: Record<keyof SchoolConfig, string> = {
  brightnessSchool: '星曜亮度表',
  gengYearSihua: '庚年四化',
  tianmaSchool: '安Thiên Mã',
  tiankongSchool: '安Thiên Không',
  jiekongSchool: '安Tiệt KhôngTuần Không',
  kuiyueSchool: '安魁钺',
  tianshiTianshang: '安Thiên SứThiên Thương',
  changshengSchool: '长生十二神',
  lateZishi: '晚Giờ Tý',
  leapMonth: '闰月归属',
};
