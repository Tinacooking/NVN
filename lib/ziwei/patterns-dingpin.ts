/**
 * 《Tử Vi》〈〉 · 
 *
 * ：〈〉，。〈〉〈〉
 *      `patterns-dinggui.ts` / `patterns-dingfu.ts`；。
 *
 * ****——「＋」（、
 * 、），。
 *  17,280  0 （、）， disputed。
 *
 * 「」：，Tuần Không／／／Tiệt Không／／
 * （`isKong`）。****，——
 *  no.3  why（ 49%）。
 * Mệnh Cung。
 *
 * ⚠️ ：`ZiweiChart.palaces` （branch=2），
 *     branch ，。：、、。
 */

import type { ZiweiChart, Palace } from './types';
import type { GeStatus, ProjectVerdict } from './patterns-dinggui';

// ──────────────────  ──────────────────

const KONG_STARS = ['Tuần Không', '副旬', '截路', 'Tiệt Không', '空亡', '副截'];
const KONGJIE = ['Địa Không', 'Địa Kiếp'];
const SHA4 = ['Kình Dương', 'Đà La', 'Hỏa Tinh', 'Linh Tinh'];

const palaceAt = (c: ZiweiChart, branch: number): Palace =>
  c.palaces.find(p => p.branch === ((branch % 12) + 12) % 12)!;

const has = (c: ZiweiChart, branch: number, name: string): boolean =>
  palaceAt(c, branch).stars.some(s => s.name === name);

const hasAny = (c: ZiweiChart, branch: number, names: string[]): boolean =>
  names.some(n => has(c, branch, n));

const hasHua = (c: ZiweiChart, branch: number, hua: 'Lộc' | 'Quyền' | 'Khoa' | 'Kỵ'): boolean =>
  palaceAt(c, branch).stars.some(s => s.siHua === hua);

const starBranch = (c: ZiweiChart, name: string): number =>
  c.palaces.find(p => p.stars.some(s => s.name === name))?.branch ?? -1;

const sanFang = (b: number): number[] => [b, (b + 4) % 12, (b + 8) % 12, (b + 6) % 12];

const isKong = (c: ZiweiChart, b: number): boolean => hasAny(c, b, KONG_STARS);

const starOf = (c: ZiweiChart, b: number, name: string) =>
  palaceAt(c, b).stars.find(s => s.name === name);

/** ：「」 */
const isXian = (c: ZiweiChart, b: number, name: string): boolean =>
  starOf(c, b, name)?.brightnessRaw === 'Hãm';

// ──────────────────  ──────────────────

export interface DingPinGe {
  /**  1-8 */
  no: number;
  name: string;
  note: string;
  status: GeStatus;
  why?: string;
  inProject: ProjectVerdict;
  fn?: (c: ZiweiChart) => boolean;
}

// ──────────────────  ──────────────────

export const DING_PIN_GE: DingPinGe[] = [
  {
    no: 1,
    name: '生不逢时',
    note: '命坐空亡逢Liêm Trinh是也',
    status: 'derivable',
    inProject: 'none',
    fn: c => {
      const b = c.mingGongBranch;
      return isKong(c, b) && has(c, b, 'Liêm Trinh');
    },
  },
  {
    no: 2,
    name: '禄逢两杀',
    note: '禄坐空亡又逢空劫杀星是也',
    status: 'derivable',
    inProject: 'none',
    // 「」：Địa KhôngĐịa Kiếp（）。
    // 、（Địa Kiếp、Địa Không， ⇔ 2h ≡ 0）。
    // （） 0.70%， 0.156%。
    fn: c => {
      const b = c.mingGongBranch;
      const lu = has(c, b, 'Lộc Tồn') || hasHua(c, b, 'Lộc');
      return lu && isKong(c, b) && KONGJIE.every(x => has(c, b, x));
    },
    why:
      '「两杀」按空劫双至读（注文「空劫杀星」并列）。空劫同宫是时辰的结构性条件，' +
      '只在子Giờ Ngọ出现，故此格天然稀有（17,280 盘 27 例，0.156%）。',
  },
  {
    no: 3,
    name: '马落空亡',
    note: '马既落亡，虽禄冲会无用，主奔波',
    status: 'disputed',
    inProject: 'none',
    // ：Thiên MãMệnh Cung（4.10%）。
    // （Thiên Mã，）：（）
    // 49.17%、Tuần Không 32.99%——Tuần KhôngThiên Mã，
    // ，，
    // 。Mệnh Cung。
    fn: c => {
      const b = c.mingGongBranch;
      return has(c, b, 'Thiên Mã') && isKong(c, b);
    },
    why:
      '注文未限定守命。任意宫读法在宽空亡口径下 49.17%（仅Tuần Không 32.99%），' +
      '且因Tuần Không宫与Thiên Mã宫同由年支定，触发按年支组恒定——三分之一的人按生年即注定，' +
      '失去格的判别力。取守命读法（4.10%），保留稀疏性并注明取舍。',
  },
  {
    no: 4,
    name: '日月藏辉',
    note: '日月反背又逢巨暗是也',
    status: 'disputed',
    inProject: 'none',
    // （Thái Dương、Thái Âm、Cự Môn）17,280  0 ：「」
    // ——Thái Dương、Cự MônTử Vi（），
    // Tử Vi。： = ，
    // 「」= Mệnh CungCự Môn。
    fn: c => {
      const b = c.mingGongBranch;
      const riB = starBranch(c, 'Thái Dương');
      const yueB = starBranch(c, 'Thái Âm');
      if (riB < 0 || yueB < 0) return false;
      const fanBei = isXian(c, riB, 'Thái Dương') || isXian(c, yueB, 'Thái Âm');
      if (!fanBei) return false;
      return sanFang(b).some(x => has(c, x, 'Cự Môn') && isXian(c, x, 'Cự Môn'));
    },
    why:
      '「反背」严读为日月皆陷，再合Cự Môn落陷共三条件——17,280 盘 0 次。' +
      '三陷互斥是安星几何的结果：Thái Dương与Cự Môn同属Tử Vi系（宫距恒定），' +
      'Thái Dương陷宫与Cự Môn陷宫不可能同时出现。取宽读：日月任一陷（反背）+' +
      '命三方逢陷Cự Môn。历代注家对「反背」本无定解，故标 disputed。',
  },
  {
    no: 5,
    name: '财与囚仇',
    note: '武贞同守身命是也',
    status: 'derivable',
    inProject: 'none',
    // Vũ KhúcLiêm Trinh 4（），「」、。
    fn: c => {
      const b = c.mingGongBranch;
      const s = c.shenGongBranch;
      return (has(c, b, 'Vũ Khúc') && has(c, s, 'Liêm Trinh')) ||
             (has(c, b, 'Liêm Trinh') && has(c, s, 'Vũ Khúc'));
    },
    why:
      'Vũ Khúc与Liêm Trinh宫距恒为 4（2,304 盘实测，武廉永不同宫），注文「同守身命」' +
      '只能取分守读法：一守命、一守身。身宫与Mệnh Cung之差恒为偶数（身 = 命 + 2×时支序），' +
      '与武廉恒距 4 相容，实测可达（17,280 盘 457 例，2.65%）。',
  },
  {
    no: 6,
    name: '一生孤贫',
    note: '谓破守命星陷地是也',
    status: 'derivable',
    inProject: 'none',
    fn: c => {
      const b = c.mingGongBranch;
      return has(c, b, 'Phá Quân') && isXian(c, b, 'Phá Quân');
    },
  },
  {
    no: 7,
    name: '君子在野',
    note: '谓四杀守身命而言临陷地是也',
    status: 'disputed',
    inProject: 'none',
    // （Kình DươngĐà LaHỏa TinhLinh Tinh、）17,280  0 ：
    // （、），
    // （Giờ SửuGiờ Tỵ），——，。
    // ：Mệnh Cung ≥2 （1.89%）。
    fn: c => {
      const b = c.mingGongBranch;
      const sha = SHA4.filter(n => has(c, b, n));
      if (sha.length < 2) return false;
      return sha.some(n => isXian(c, b, n));
    },
    why:
      '「四杀守身命」严读为四星全落身命两宫——羊陀恒隔二宫可以分居身命' +
      '（身命恰隔二宫时），但火铃再同落此两宫在 17,280 盘上 0 次。非结构性' +
      '无解（无纯安星证明），故不标 unreachable，取宽读：Mệnh Cung ≥2 颗四杀且' +
      '其一落陷。「身命并判」的更宽读法未并入，触发率会更高。',
  },
  {
    no: 8,
    name: '两重Hoa Cái',
    note: '谓Lộc TồnHóa Lộc坐命遇空劫是也',
    status: 'derivable',
    inProject: 'none',
    // 「」：Lộc TồnHóa Lộc（0.60%），（0.064%）。
    // （Lộc TồnHóa Lộc） 1.9%。
    fn: c => {
      const b = c.mingGongBranch;
      return has(c, b, 'Lộc Tồn') && hasHua(c, b, 'Lộc') && hasAny(c, b, KONGJIE);
    },
    why:
      '「两重」按双禄同坐命读：Lộc Tồn坐命且Mệnh Cung有Hóa Lộc（年干使某星Hóa Lộc恰好落在' +
      'Lộc Tồn宫，17,280 盘 104 例，0.60%），再遇Địa KhôngĐịa Kiếp，得 11 例（0.064%）。' +
      '历代注家有取单禄宽读者（1.9%），从严。',
  },
];

// ──────────────────  ──────────────────

export interface DingPinHit {
  no: number;
  name: string;
  note: string;
  status: GeStatus;
}

/**
 * 〈〉。。
 */
export function detectDingPin(chart: ZiweiChart): DingPinHit[] {
  const out: DingPinHit[] = [];
  for (const g of DING_PIN_GE) {
    if (!g.fn) continue;
    if (g.fn(chart)) {
      out.push({ no: g.no, name: g.name, note: g.note, status: g.status });
    }
  }
  return out;
}

/** （，disputed ） */
export const DING_PIN_JUDGEABLE = DING_PIN_GE.filter(g => !!g.fn).length;

/** （） */
export const DING_PIN_UNREACHABLE = DING_PIN_GE.filter(g => g.status === 'unreachable');
