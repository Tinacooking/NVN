/**
 * 《Tử Vi》〈〉 · 
 *
 * ：〈〉，。〈〉〈〉〈〉
 *       patterns-dinggui/dingfu/dingpin.ts；（、、
 *       disputed ）。
 *
 * ★ ：，。
 *   「」「」「」「」「」「
 *   」，。
 *   「、（）」，「」。
 *   ：`detectDingZa(chart)` ；`detectDingZa(chart, { age })`
 *   （UI 「」 chart.currentAge）。
 *   **** detectPatterns——，
 *   《》。
 *
 * （「 /  / 」，，
 * ）：
 *  - ：， brightnessRaw 「」（7 ， dingpin ）；
 *  - （）： ≥1  brightnessRaw 「」「」；
 *  - ：Mệnh Cung， ≥2， ≤1；
 *  - ：Tả PhụHữu Bật、、、Lộc Tồn、Thiên Mã，（ dinggui ）；
 *  - ：Tuần Không///Tiệt Không//（ dinggui/dingpin ）；
 *  - Mệnh Cung：（）。
 *    （( +  − 5) mod 12），/ ±1 
 *    ， no.6  why。（），
 *    ——， no.6  disputed。
 *
 * ⚠️ ：`ZiweiChart.palaces` （branch=2），
 *     branch ，。 startAge ，
 *    daXians （patterns-dinggui ）。
 */

import type { ZiweiChart, Star, DaXian } from './types';
import type { GeStatus } from './patterns-dinggui';

// ──────────────────  ──────────────────

const palaceAt = (c: ZiweiChart, branch: number) =>
  c.palaces.find(p => p.branch === ((branch % 12) + 12) % 12)!;

const starsAt = (c: ZiweiChart, branch: number): Star[] => palaceAt(c, branch).stars;

const has = (c: ZiweiChart, branch: number, name: string): boolean =>
  starsAt(c, branch).some(s => s.name === name);

const starOf = (c: ZiweiChart, branch: number, name: string): Star | undefined =>
  starsAt(c, branch).find(s => s.name === name);

const majorsAt = (c: ZiweiChart, branch: number): Star[] =>
  starsAt(c, branch).filter(s => s.type === 'major');

/**  +  +  */
const sanFang = (b: number): number[] => [b, (b + 4) % 12, (b + 8) % 12, (b + 6) % 12];

// ──────────────────  ──────────────────

const SHA_STARS = ['Kình Dương', 'Đà La', 'Hỏa Tinh', 'Linh Tinh', 'Địa Không', 'Địa Kiếp'];
const JI_STARS = ['Tả Phụ', 'Hữu Bật', 'Văn Xương', 'Văn Khúc', 'Thiên Khôi', 'Thiên Việt', 'Lộc Tồn', 'Thiên Mã'];
const KONG_STARS = ['Tuần Không', '副旬', '截路', 'Tiệt Không', '空亡', '副截'];
const MU_BRANCHES = [1, 4, 7, 10]; // ，

const isXian = (s: Star): boolean => s.brightnessRaw === 'Hãm';
const isMiaoWang = (s: Star): boolean => s.brightnessRaw === 'Miếu' || s.brightnessRaw === 'Vượng';

/** ：， */
const isWeakPalace = (c: ZiweiChart, b: number): boolean => {
  const majors = majorsAt(c, b);
  return majors.length === 0 || majors.every(isXian);
};

/** （）： */
const isStrongPalace = (c: ZiweiChart, b: number): boolean =>
  majorsAt(c, b).some(isMiaoWang);

/** （ + Hóa Lộc） */
const jiCountIn = (c: ZiweiChart, branches: number[]): number =>
  branches.reduce((n, b) => n + starsAt(c, b).filter(
    s => JI_STARS.includes(s.name) || (s.type === 'major' && s.siHua && s.siHua !== 'Kỵ'),
  ).length, 0);

/**  */
const shaCountIn = (c: ZiweiChart, branches: number[]): number =>
  branches.reduce((n, b) => n + starsAt(c, b).filter(s => SHA_STARS.includes(s.name)).length, 0);

const isKongPalace = (c: ZiweiChart, b: number): boolean =>
  starsAt(c, b).some(s => KONG_STARS.includes(s.name));

/** ：Mệnh Cung +  ≥2 +  ≤1（） */
const isXianHao = (c: ZiweiChart, dx: DaXian): boolean => {
  const b = dx.palaceBranch;
  if (!isStrongPalace(c, b)) return false;
  const sf = sanFang(b);
  return jiCountIn(c, sf) >= 2 && shaCountIn(c, sf) <= 1;
};

/** （）： */
const starSitsKong = (c: ZiweiChart, name: string): boolean => {
  const b = c.palaces.find(p => p.stars.some(s => s.name === name))?.branch;
  return b === undefined ? false : isKongPalace(c, b);
};

/** （，）： age →  */
const yearBranchOf = (c: ZiweiChart, age: number): number =>
  (((c.birthInfo.year + age - 1 - 4) % 12) + 12) % 12;

type Grade = 'ji' | 'xiong' | 'ping';

/**
 * （no.6 ，）：
 *  - ：Mệnh CungHóa Kỵ， ≥2；
 *  - ：（Lộc Tồn/Hóa Lộc） ≥2，Mệnh Cung；
 *  - ：。
 */
const liuNianGrade = (c: ZiweiChart, age: number): Grade => {
  const b = yearBranchOf(c, age);
  const shaInMing = starsAt(c, b).filter(s => SHA_STARS.includes(s.name)).length;
  const jiInMing = starsAt(c, b).some(s => s.siHua === 'Kỵ');
  if (jiInMing || shaInMing >= 2) return 'xiong';
  const sf = sanFang(b);
  const hasLu = sf.some(x => starsAt(c, x).some(s => s.name === 'Lộc Tồn' || s.siHua === 'Lộc'));
  if (hasLu || jiCountIn(c, sf) >= 2) return 'ji';
  return 'ping';
};

// ──────────────────  ──────────────────

export interface DingZaGe {
  /**  1-8 */
  no: number;
  name: string;
  /**  */
  note: string;
  status: GeStatus;
  /** status  disputed ；derivable  */
  why?: string;
  /** ： /  /  */
  unit: '大限' | '流年';
  /**
   * ：。
   *  - unit === ''：（dxs ）；
   *  - unit === ''：「」—— startAge/endAge 
   *    ，palaceBranch/palaceName Mệnh Cung。
   */
  judge?: (c: ZiweiChart, dxs: DaXian[]) => Array<{
    dx?: DaXian;
    startAge?: number;
    endAge?: number;
    detail?: string;
  }>;
}

// ──────────────────  ──────────────────

export const DING_ZA_GE: DingZaGe[] = [
  {
    no: 1,
    name: '风云际会',
    note: '身命虽弱二限逢禄马是也',
    status: 'derivable',
    unit: '大限',
    // 「」。：Mệnh Cung
    // ， 10×4 ，——，
    // （）。，
    //  no.1 why ，。
    // 「」：Mệnh Cung（）。
    // 「」：（Lộc Tồn/Hóa Lộc）Thiên Mã。
    why:
      '「二限」双层读法流年层近空转：流年Mệnh Cung十年走十宫，三方四正覆盖面 ' +
      '≈ 全盘，大限层成立时流年层几乎必然成立（实测计数相同），故判大限层。',
    judge: (c, dxs) => {
      if (!isWeakPalace(c, c.mingGongBranch)) return [];
      if (!isWeakPalace(c, c.shenGongBranch)) return [];
      return dxs.filter(dx => {
        const sf = sanFang(dx.palaceBranch);
        const hasLu = sf.some(b =>
          starsAt(c, b).some(s => s.name === 'Lộc Tồn' || s.siHua === 'Lộc'));
        const hasMa = sf.some(b => has(c, b, 'Thiên Mã'));
        return hasLu && hasMa;
      }).map(dx => ({ dx }));
    },
  },
  {
    no: 2,
    name: '锦上添花',
    note: '谓限破恶星而行吉地是也',
    status: 'derivable',
    unit: '大限',
    // 「」（Mệnh Cung）；「」
    // （Mệnh Cung + ≥2 + ≤1）——，
    // ，「」。（/） 22%/、
    // 96% ，，。
    judge: (c, dxs) => dxs.filter(dx =>
      starsAt(c, dx.palaceBranch).some(s => SHA_STARS.includes(s.name)) &&
      isXianHao(c, dx),
    ).map(dx => ({ dx })),
  },
  {
    no: 3,
    name: '禄衰马困',
    note: '限逢Thất Sát禄马空亡是也',
    status: 'derivable',
    unit: '大限',
    // 「Thất Sát」：Thất Sát（「」，「」）。
    // 「」：「」（Lộc Tồn）＋「」（Thiên Mã），
    // ，****（，）。
    // 「」 22%/、66% ，，。
    judge: (c, dxs) => dxs.filter(dx => {
      const sf = sanFang(dx.palaceBranch);
      const sha7 = sf.some(b => has(c, b, 'Thất Sát'));
      const luMaKong = starSitsKong(c, 'Lộc Tồn') && starSitsKong(c, 'Thiên Mã');
      return sha7 && luMaKong;
    }).map(dx => ({ dx })),
  },
  {
    no: 4,
    name: '衣锦还乡',
    note: '少年不遂四十后行墓运是也',
    status: 'disputed',
    unit: '大限',
    // 「」，，：
    //  ≥ 40 Mệnh Cung（，）。
    why:
      '「少年不遂」为履历陈述，命盘不可判，仅实现「四十后行墓运」半句：' +
      '大限起岁 ≥ 40 且限Mệnh Cung在丑辰未戌。前半句留待使用者自证或他表旁证。',
    judge: (c, dxs) => dxs.filter(dx =>
      dx.startAge >= 40 && MU_BRANCHES.includes(dx.palaceBranch),
    ).map(dx => ({ dx })),
  },
  {
    no: 5,
    name: '步数无依',
    note: '前限接后限连绵不分是也',
    status: 'disputed',
    unit: '大限',
    // 「」。：Mệnh Cung（）
    // ——，「」；hit ，why 。
    why:
      '「连绵不分」注家无定解，取「相邻两限限Mệnh Cung皆弱（无主星可依）」读法，' +
      'hit 记在后限。宫弱 = 无主星或主星全陷。',
    judge: (c, dxs) => {
      const out: Array<{ dx: DaXian; detail?: string }> = [];
      for (let i = 1; i < dxs.length; i++) {
        const prev = dxs[i - 1], cur = dxs[i];
        if (isWeakPalace(c, prev.palaceBranch) && isWeakPalace(c, cur.palaceBranch)) {
          out.push({
            dx: cur,
            detail: `前限 ${prev.startAge}-${prev.endAge} 岁（${palaceAt(c, prev.palaceBranch).name}）连此限皆弱`,
          });
        }
      }
      return out;
    },
  },
  {
    no: 6,
    name: '水上驾星',
    note: '一年好一年不好是也',
    status: 'disputed',
    unit: '流年',
    // 。「」「」，（liuNianGrade，
    // ）： = Mệnh CungHóa Kỵ ≥2； = 
    //  ≥2 Mệnh Cung； = 。「」= 
    // （）。hit 。
    why:
      '「好」「不好」原文无判据，自建度量判（凶 = 流年Mệnh Cung坐生年Hóa Kỵ或六煞≥2；' +
      '吉 = 三方会禄或会吉≥2 且Mệnh Cung不凶），不计流年四化，故颗粒度粗；' +
      '流年地支按公历年序推，农历/立春边界年 ±1 岁误差。交替 = 连续两岁吉凶相接。',
    judge: (c, dxs) => {
      const lastAge = dxs.length ? dxs[dxs.length - 1].endAge : 100;
      const out: Array<{ startAge: number; endAge: number; detail: string }> = [];
      for (let a = 1; a < lastAge; a++) {
        const g1 = liuNianGrade(c, a), g2 = liuNianGrade(c, a + 1);
        const alt = (g1 === 'ji' && g2 === 'xiong') || (g1 === 'xiong' && g2 === 'ji');
        if (alt) {
          const b2 = yearBranchOf(c, a + 1);
          out.push({
            startAge: a,
            endAge: a + 1,
            detail: `第 ${a}-${a + 1} 岁（虚岁）吉凶交替，后一年流年Mệnh Cung在 ${palaceAt(c, b2).name}`,
          });
        }
      }
      return out;
    },
  },
  {
    no: 7,
    name: '吉凶相伴',
    note: '命有主星限前则发限衰不发是也',
    status: 'disputed',
    unit: '大限',
    // ：「 /  / 」——「」「」、
    // 「」。：Mệnh Cung（），（
    // ）「」；。hit = 。
    why:
      '断句歧义（「限前则发」一作限逢、一作限强），取「Mệnh Cung有主星且本限限好 ' +
      '（限Mệnh Cung强 + 三方会吉≥2 + 六煞≤1）则为发限」读法。',
    judge: (c, dxs) => {
      if (majorsAt(c, c.mingGongBranch).length === 0) return [];
      return dxs.filter(dx => isXianHao(c, dx)).map(dx => ({ dx }));
    },
  },
  {
    no: 8,
    name: '枯木逢春',
    note: '谓命衰限好是也',
    status: 'derivable',
    unit: '大限',
    // 「」= Mệnh Cung（）；「」= （Mệnh Cung + 
    // ≥2 +  ≤1）。 no.7 ：Mệnh Cung，Mệnh Cung。
    judge: (c, dxs) => {
      if (!isWeakPalace(c, c.mingGongBranch)) return [];
      return dxs.filter(dx => isXianHao(c, dx)).map(dx => ({ dx }));
    },
  },
];

// ──────────────────  ──────────────────

export interface DingZaHit {
  no: number;
  name: string;
  note: string;
  status: GeStatus;
  /** ： /  */
  unit: '大限' | '流年';
  /** （）（） */
  startAge?: number;
  endAge?: number;
  /** Mệnh Cung（）Mệnh Cung（） */
  palaceBranch?: number;
  palaceName?: string;
  detail?: string;
  why?: string;
}

/**
 * 〈〉。（/）。
 *
 * - `opts.age` （：startAge ≤ age ≤ endAge；
 *   ：startAge  endAge  age）。
 * - ：、。
 */
export function detectDingZa(
  chart: ZiweiChart,
  opts?: { age?: number },
): DingZaHit[] {
  const dxs = [...chart.daXians].sort((a, b) => a.startAge - b.startAge);
  const out: DingZaHit[] = [];
  for (const g of DING_ZA_GE) {
    if (!g.judge) continue;
    const geWhy = g.why;
    for (const u of g.judge(chart, dxs)) {
      const dx = u.dx;
      const startAge = dx?.startAge ?? u.startAge;
      const endAge = dx?.endAge ?? u.endAge;
      const b = dx?.palaceBranch ?? (u.startAge !== undefined
        ? yearBranchOf(chart, u.endAge ?? u.startAge) : undefined);
      if (opts?.age !== undefined) {
        if (startAge === undefined || endAge === undefined) continue;
        if (g.unit === '大限' ? (opts.age < startAge || opts.age > endAge)
                              : (opts.age !== startAge && opts.age !== endAge)) continue;
      }
      out.push({
        no: g.no,
        name: g.name,
        note: g.note,
        status: g.status,
        unit: g.unit,
        startAge,
        endAge,
        palaceBranch: b,
        palaceName: b === undefined ? undefined : palaceAt(chart, b).name,
        detail: u.detail,
        why: geWhy,
      });
    }
  }
  out.sort((a, b) => a.no - b.no || (a.startAge ?? 0) - (b.startAge ?? 0));
  return out;
}

/** （，disputed ） */
export const DING_ZA_JUDGEABLE = DING_ZA_GE.filter(g => !!g.judge).length;

/** 「」（UI ） */
export function getCurrentDingZa(chart: ZiweiChart): DingZaHit[] {
  return detectDingZa(chart, { age: chart.currentAge });
}
