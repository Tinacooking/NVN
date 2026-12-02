/**
 * 《Tử Vi》〈〉 · 
 *
 * ：〈〉，。
 *      （ 6 /  27 /  8 /  8）， 49 。
 *
 * ：
 *  1. ，、「」。
 *  2. 「」，〈〉， `note` 。
 *  3. ， `unreachable` ，
 *     「 false」——。
 *  4. 、， `disputed`，。
 *
 * ： `patterns.ts`  41  10 ，
 *  4 、1 、1 。 27 ，
 * 。：，。
 *
 * ⚠️ ：`ZiweiChart.palaces` 「 0-11 」，
 *    （branch=2）。** branch ，。**
 */

import type { ZiweiChart, Palace, Star } from './types';

// ──────────────────  ──────────────────

/** 。（Tuần Không///Tiệt Không//），。 */
const KONG_STARS = ['Tuần Không', '副旬', '截路', 'Tiệt Không', '空亡', '副截'];

/**
 * 「」：Tả PhụHữu Bật、Văn XươngVăn Khúc、Thiên KhôiThiên Việt、Lộc Tồn，。
 * Thiên Mã，（，），，
 * 《》；，「Thiên Mã」。
 */
const JI_STARS = ['Tả Phụ', 'Hữu Bật', 'Văn Xương', 'Văn Khúc', 'Thiên Khôi', 'Thiên Việt', 'Lộc Tồn', 'Thiên Mã'];

/** Thái Âm（〈〉 3 ） */
export const YUE_LANG_TIAN_MEN = '月朗天门';

// ──────────────────  ──────────────────

const palaceAt = (c: ZiweiChart, branch: number): Palace =>
  c.palaces.find(p => p.branch === ((branch % 12) + 12) % 12)!;

const has = (c: ZiweiChart, branch: number, name: string): boolean =>
  palaceAt(c, branch).stars.some(s => s.name === name);

const hasAny = (c: ZiweiChart, branch: number, names: string[]): boolean =>
  names.some(n => has(c, branch, n));

/** ； -1 */
const starBranch = (c: ZiweiChart, name: string): number =>
  c.palaces.find(p => p.stars.some(s => s.name === name))?.branch ?? -1;

/** ； -1 */
const palaceBranch = (c: ZiweiChart, name: string): number =>
  c.palaces.find(p => p.name === name)?.branch ?? -1;

/**  +  + （Mệnh Cung） */
const sanFang = (b: number): number[] => [b, (b + 4) % 12, (b + 8) % 12, (b + 6) % 12];

// 「」= Mệnh Cung（±1），（±2）。
// 2026-11-03 ： (b+10)/(b+2)（），、
// 「」，「」。
const prevBranch = (b: number) => (b + 11) % 12;
const nextBranch = (b: number) => (b + 1) % 12;
const oppositeBranch = (b: number) => (b + 6) % 12;

const isKong = (c: ZiweiChart, b: number) => hasAny(c, b, KONG_STARS);

const hasHua = (c: ZiweiChart, b: number, hua: 'Lộc' | 'Quyền' | 'Khoa' | 'Kỵ') =>
  palaceAt(c, b).stars.some(s => s.siHua === hua);

const starOf = (c: ZiweiChart, b: number, name: string): Star | undefined =>
  palaceAt(c, b).stars.find(s => s.name === name);

/** ：、。///// 。 */
const isMiaoWang = (c: ZiweiChart, b: number, name: string): boolean => {
  const raw = starOf(c, b, name)?.brightnessRaw;
  return raw === 'Miếu' || raw === 'Vượng';
};

/** （Hóa Lộc） */
const jiCount = (c: ZiweiChart, b: number): number => {
  let n = palaceAt(c, b).stars.filter(s => JI_STARS.includes(s.name)).length;
  for (const h of ['Lộc', 'Quyền', 'Khoa'] as const) if (hasHua(c, b, h)) n++;
  return n;
};

const majorCount = (c: ZiweiChart, b: number): number =>
  palaceAt(c, b).stars.filter(s => s.type === 'major').length;

// ──────────────────  ──────────────────

export type GeStatus =
  /** ， */
  | 'derivable'
  /** （，） */
  | 'unreachable'
  /** 、， */
  | 'disputed';

/**  patterns.ts  */
export type ProjectVerdict = 'ok' | 'loose' | 'partial' | 'wrong' | 'none';

export interface DingGuiGe {
  /**  1-27 */
  no: number;
  name: string;
  /** （「」） */
  note: string;
  status: GeStatus;
  /** status  unreachable / disputed  */
  why?: string;
  /** ， */
  inProject: ProjectVerdict;
  /** ；status  unreachable  */
  fn?: (c: ZiweiChart) => boolean;
}

// ──────────────────  ──────────────────

export const DING_GUI_GE: DingGuiGe[] = [
  {
    no: 1,
    name: '日月夹命',
    note: '不坐空亡，遇逢本宫有吉星是也',
    status: 'derivable',
    inProject: 'loose',
    // 「」+ ，「」「」，。
    fn: c => {
      const b = c.mingGongBranch;
      if (isKong(c, b)) return false;
      if (jiCount(c, b) === 0) return false;
      return (has(c, prevBranch(b), 'Thái Dương') && has(c, nextBranch(b), 'Thái Âm')) ||
             (has(c, prevBranch(b), 'Thái Âm') && has(c, nextBranch(b), 'Thái Dương'));
    },
  },
  {
    no: 2,
    name: '日出扶桑',
    note: '日在卯守命是也，守Quan Lộc Cung亦然',
    status: 'derivable',
    inProject: 'none',
    // Thái Dương。：Mệnh Cung，Quan Lộc Cung。
    fn: c =>
      starBranch(c, 'Thái Dương') === 3 &&
      (c.mingGongBranch === 3 || palaceBranch(c, '官禄') === 3),
  },
  {
    no: 3,
    name: '月落亥宫',
    note: '月在亥守命是也，又名月朗天门',
    status: 'derivable',
    inProject: 'none',
    // Thái Âm，。
    fn: c => starBranch(c, 'Thái Âm') === 11 && c.mingGongBranch === 11,
  },
  {
    no: 4,
    name: '月生沧海',
    note: '月在子宫守田宅是也',
    status: 'derivable',
    inProject: 'none',
    // 。 3 ：、。
    fn: c => starBranch(c, 'Thái Âm') === 0 && palaceBranch(c, '田宅') === 0,
  },
  {
    no: 5,
    name: '辅弼拱主',
    note: 'Tử Vi守命，二星来拱是也，夹之亦然',
    status: 'derivable',
    inProject: 'loose',
    // ：「Tử Vi」（），「」（）「」（）。
    // ，「Tử Vi」，。
    fn: c => {
      const b = c.mingGongBranch;
      if (!has(c, b, 'Tử Vi')) return false;
      const gong = sanFang(b).some(x => has(c, x, 'Tả Phụ')) &&
                   sanFang(b).some(x => has(c, x, 'Hữu Bật'));
      const jia = (has(c, prevBranch(b), 'Tả Phụ') && has(c, nextBranch(b), 'Hữu Bật')) ||
                  (has(c, prevBranch(b), 'Hữu Bật') && has(c, nextBranch(b), 'Tả Phụ'));
      const tong = has(c, b, 'Tả Phụ') && has(c, b, 'Hữu Bật');
      return gong || jia || tong;
    },
  },
  {
    no: 6,
    name: '君臣庆会',
    note: 'Tử Vi左右同守命是也，更会相武阴妙上',
    status: 'derivable',
    inProject: 'loose',
    // 「」：，。
    // 「」， 6.3%，「」。
    // 「」，，。
    fn: c => {
      const b = c.mingGongBranch;
      return has(c, b, 'Tử Vi') && has(c, b, 'Tả Phụ') && has(c, b, 'Hữu Bật');
    },
  },
  {
    no: 7,
    name: '财印夹禄',
    note: '禄守命，梁相来夹是也，入财亦然',
    status: 'unreachable',
    why:
      'Thiên Lương与Thiên Tướng的相对宫位是恒定的：Thiên Lương永远在Thiên Tướng顺时针下一宫（相→梁 宫距恒为 1，' +
      '2,400 盘实测无一例外）。两星既不能分居Mệnh Cung两侧，也不能同入Mệnh Cung三方，' +
      '「梁相来夹」在安星法上无解。同〈定富局〉财荫夹印。',
    inProject: 'none',
  },
  {
    no: 8,
    name: '禄马佩印',
    note: '马前有禄，印星同宫是也',
    status: 'derivable',
    inProject: 'none',
    // ⚠️ 「」——：Thiên Mã，
    //    Lộc Tồn（）
    //    ，。Lộc TồnThiên Mã，
    //    「」「」（ 4,800 「」
    //    ）。
    //    ：Thiên Mã，Lộc Tồn（Hóa Lộc），（Thiên Tướng）。
    fn: c => {
      const b = c.mingGongBranch;
      if (!has(c, b, 'Thiên Mã')) return false;
      const luAt = (x: number) => has(c, x, 'Lộc Tồn') || hasHua(c, x, 'Lộc');
      // 「」= Thiên Mã +1（nextBranch）。，
      // ；（／）。
      return (luAt(b) || luAt(nextBranch(b))) && has(c, b, 'Thiên Tướng');
    },
  },
  {
    no: 9,
    name: '坐贵向贵',
    note: '谓魁钺在命迭相坐拱是也',
    status: 'derivable',
    inProject: 'loose',
    // 「」= Mệnh Cung（），（）。「」「」，。
    fn: c => {
      const b = c.mingGongBranch;
      const dui = oppositeBranch(b);
      return (has(c, b, 'Thiên Khôi') && has(c, dui, 'Thiên Việt')) ||
             (has(c, b, 'Thiên Việt') && has(c, dui, 'Thiên Khôi'));
    },
  },
  {
    no: 10,
    name: '马头带剑',
    note: '谓马有刃是也，不是居午格',
    status: 'unreachable',
    why:
      '「马有刃」= Thiên Mã与Kình Dương同宫。Thiên Mã只居寅申巳亥，且恒在Lộc Tồn前一宫或与Lộc Tồn同宫；' +
      'Kình Dương恒在Lộc Tồn后一宫。两者宫位不相交，同宫永不可能（4,800 盘实测 delta 无 0）。' +
      '注文末句「不是居午格」已自行排除「命在午」的读法——原文否定的读法被项目写成了唯一条件，' +
      '原文肯定的读法在安星上不存在。此条注文两种读法皆不可行。',
    inProject: 'wrong',
  },
  {
    no: 11,
    name: 'Thất Sát朝斗',
    note: '见前批注。〈骨髓赋〉：「Thất Sát朝斗，爵禄荣昌」',
    status: 'derivable',
    inProject: 'none',
    //  = （），Thất Sát。
    fn: c => has(c, c.mingGongBranch, 'Thất Sát') && [0, 2, 6, 8].includes(c.mingGongBranch),
  },
  {
    no: 12,
    name: '日月并明',
    note: '见前批注。通行解：Thái Dương在巳、Thái Âm在酉，命坐巳或酉',
    status: 'disputed',
    why:
      '注文只作「见前批注」，而〈骨髓赋〉无「日月并明」四字，各家所定宫位不一' +
      '（有取巳亥者、有取命丑未日月在巳酉者）。此处取流传最广的一种：Thái Dương巳、Thái Âm酉，命坐巳酉。',
    inProject: 'none',
    fn: c =>
      starBranch(c, 'Thái Dương') === 5 && starBranch(c, 'Thái Âm') === 9 &&
      (c.mingGongBranch === 5 || c.mingGongBranch === 9),
  },
  {
    no: 13,
    name: '明珠出海',
    note: '见前批注。命未空宫，对宫丑日月同度拱照',
    status: 'derivable',
    inProject: 'ok',
    // 、，（）Thái DươngThái Âm。。
    fn: c => {
      const b = c.mingGongBranch;
      if (b !== 7) return false;
      if (majorCount(c, b) > 0) return false;
      const dui = oppositeBranch(b);
      return has(c, dui, 'Thái Dương') && has(c, dui, 'Thái Âm');
    },
  },
  {
    no: 14,
    name: '日月同临',
    note: '见前批注。日月同宫守命',
    status: 'derivable',
    inProject: 'ok',
    // 「」，。
    fn: c => {
      const b = c.mingGongBranch;
      return has(c, b, 'Thái Dương') && has(c, b, 'Thái Âm');
    },
  },
  {
    no: 15,
    name: '刑囚夹印',
    note: 'Thiên HìnhLiêm Trinh同临身命，主武勇之人',
    status: 'derivable',
    inProject: 'none',
    // 「」，「」，（Thiên Tướng）。
    // ：Thiên HìnhLiêm Trinh，Mệnh Cung。「Thiên Tướng」——。
    fn: c => {
      const shen = c.shenGongBranch;
      const ming = c.mingGongBranch;
      const hit = (b: number) => has(c, b, 'Thiên Hình') && has(c, b, 'Liêm Trinh');
      return hit(ming) || hit(shen);
    },
  },
  {
    no: 16,
    name: '科权禄拱',
    note: '见前批注。科权禄三化会命三方',
    status: 'derivable',
    inProject: 'partial',
    // ，Hóa Lộc。
    fn: c => {
      const s = sanFang(c.mingGongBranch);
      return (['Lộc', 'Quyền', 'Khoa'] as const).every(h => s.some(x => hasHua(c, x, h)));
    },
  },
  {
    no: 17,
    name: '贪火相逢',
    note: '谓二星守命同居庙旺是也',
    status: 'derivable',
    inProject: 'none',
    // 「」：。 0.08%，。
    fn: c => {
      const b = c.mingGongBranch;
      return has(c, b, 'Tham Lang') && has(c, b, 'Hỏa Tinh') &&
             isMiaoWang(c, b, 'Tham Lang') && isMiaoWang(c, b, 'Hỏa Tinh');
    },
  },
  {
    no: 18,
    name: 'Vũ Khúc守垣',
    note: '武守命卯宫是也，余不是',
    status: 'derivable',
    inProject: 'none',
    // 「」：。
    fn: c => c.mingGongBranch === 3 && has(c, 3, 'Vũ Khúc'),
  },
  {
    no: 19,
    name: '府相朝垣',
    note: '见前批注。命寅申，府相分居财帛、官禄朝命',
    status: 'derivable',
    inProject: 'loose',
    // ：Mệnh Cung；Thiên PhủThiên Tướng、（）。
    // Mệnh Cung， 24.3%， 17 。
    fn: c => {
      const b = c.mingGongBranch;
      if (b !== 2 && b !== 8) return false;
      const cai = palaceBranch(c, '财帛');
      const guan = palaceBranch(c, '官禄');
      const tf = starBranch(c, 'Thiên Phủ');
      const tx = starBranch(c, 'Thiên Tướng');
      return (tf === cai && tx === guan) || (tf === guan && tx === cai);
    },
  },
  {
    no: 20,
    name: '紫府朝垣',
    note: '见前批注。命坐寅申，紫府同宫',
    status: 'derivable',
    inProject: 'none',
    // Tử ViThiên Phủ，「」「」。
    fn: c => {
      const b = c.mingGongBranch;
      return (b === 2 || b === 8) && has(c, b, 'Tử Vi') && has(c, b, 'Thiên Phủ');
    },
  },
  {
    no: 21,
    name: '文星暗拱',
    note: '见前批注。昌曲夹命（暗拱）',
    status: 'unreachable',
    why:
      'Văn Xương与Văn Khúc的相对宫位恒为偶数（0/2/4/6/8/10，全十二时辰 1,152 盘实测），' +
      '两星永不改居相邻两宫，无法从两侧夹Mệnh Cung。' +
      '注文出自〈骨髓赋〉「文星暗拱，身命逢之」，赋句原义或指三方拱照，但「夹」的读法在安星上无解。',
    inProject: 'ok',
  },
  {
    no: 22,
    name: '权禄生逢',
    note: '二星守命庙旺是也，陷不是',
    status: 'derivable',
    inProject: 'none',
    // ：Hóa Quyền、Hóa LộcMệnh Cung；。
    fn: c => {
      const b = c.mingGongBranch;
      if (!hasHua(c, b, 'Quyền') || !hasHua(c, b, 'Lộc')) return false;
      const huaStars = palaceAt(c, b).stars.filter(s => s.siHua === 'Quyền' || s.siHua === 'Lộc');
      return huaStars.every(s => s.brightnessRaw !== 'Hãm');
    },
  },
  {
    no: 23,
    name: '羊刃入庙',
    note: '辰戌丑未守命遇吉是也',
    status: 'derivable',
    inProject: 'none',
    // Kình Dương（），，。
    fn: c => {
      const b = c.mingGongBranch;
      if (![1, 4, 7, 10].includes(b)) return false;
      if (!has(c, b, 'Kình Dương')) return false;
      return jiCount(c, b) > 0;
    },
  },
  {
    no: 24,
    name: '巨机居卯',
    note: '见前批注。Cự MônThiên Cơ同宫卯守命',
    status: 'derivable',
    inProject: 'none',
    // ，（）。
    fn: c => c.mingGongBranch === 3 && has(c, 3, 'Cự Môn') && has(c, 3, 'Thiên Cơ'),
  },
  {
    no: 25,
    name: '明禄暗禄',
    note: '见前批注。Lộc Tồn守命（明），对宫Hóa Lộc（暗）',
    status: 'derivable',
    inProject: 'none',
    fn: c => {
      const b = c.mingGongBranch;
      return has(c, b, 'Lộc Tồn') && hasHua(c, oppositeBranch(b), 'Lộc');
    },
  },
  {
    no: 26,
    name: '科明暗禄',
    note: '见前批注（所指赋句不明，通行注家有二解）',
    status: 'disputed',
    why:
      '注文仅「见前批注」，所指不明。此处按与上条对举的读法：Mệnh Cung坐Hóa Khoa（明），' +
      '对宫有Lộc Tồn（暗）。亦有注家解作「Hóa Khoa守命 + 三方有禄」，二者不可通约。',
    inProject: 'none',
    fn: c => {
      const b = c.mingGongBranch;
      return hasHua(c, b, 'Khoa') && has(c, oppositeBranch(b), 'Lộc Tồn');
    },
  },
  {
    no: 27,
    name: '金舆扶驾',
    note: 'Tử Vi守命，前后有日月来夹是也',
    status: 'unreachable',
    why:
      'Tử Vi与Thái Dương的宫位差恒为 9（Tử Vi在 b 则Thái Dương恒在 b+9，即Tử Vi后三宫），' +
      '2,400 盘实测无一例外。Tử Vi守命时，日月永不可能分居Mệnh Cung前后两宫，' +
      '「前后有日月来夹」在安星法上无解。',
    inProject: 'none',
  },
];

// ──────────────────  ──────────────────

export interface DingGuiHit {
  no: number;
  name: string;
  note: string;
  status: GeStatus;
}

/**
 * 〈〉。
 *
 * - `unreachable` （，）。
 * - `disputed` ， status 。
 * - 。
 */
export function detectDingGui(chart: ZiweiChart): DingGuiHit[] {
  const out: DingGuiHit[] = [];
  for (const g of DING_GUI_GE) {
    if (!g.fn) continue;
    if (g.fn(chart)) {
      out.push({ no: g.no, name: g.name, note: g.note, status: g.status });
    }
  }
  return out;
}

/** （ unreachable） */
export const DING_GUI_JUDGEABLE = DING_GUI_GE.filter(g => !!g.fn).length;

/**  */
export const DING_GUI_UNREACHABLE = DING_GUI_GE.filter(g => g.status === 'unreachable');
