/**
 * 《Tử Vi》〈〉 · 
 *
 * ：〈〉，。〈〉
 *      `patterns-dinggui.ts`；（、、）。
 *
 * （、），「/」——
 * Thiên LươngThiên Tướng（delta  1），，
 * （ {+4,+8}  {+6}  2）。
 *
 * ：
 *  - ：Thái DươngVũ Khúc（delta  1，2,304 ），
 *    「」Thái Âm、Thái Dương；
 *  - ：Lộc TồnThiên Mã（Thiên Mã，Lộc Tồn
 *    ，），「」、。
 *
 * ⚠️ ：`ZiweiChart.palaces` （branch=2），
 *     branch ，。helper「」=  ±1， ±2。
 */

import type { ZiweiChart, Palace } from './types';
import type { GeStatus, ProjectVerdict } from './patterns-dinggui';

// ──────────────────  ──────────────────

const palaceAt = (c: ZiweiChart, branch: number): Palace =>
  c.palaces.find(p => p.branch === ((branch % 12) + 12) % 12)!;

const has = (c: ZiweiChart, branch: number, name: string): boolean =>
  palaceAt(c, branch).stars.some(s => s.name === name);

const starBranch = (c: ZiweiChart, name: string): number =>
  c.palaces.find(p => p.stars.some(s => s.name === name))?.branch ?? -1;

const palaceBranch = (c: ZiweiChart, name: string): number =>
  c.palaces.find(p => p.name === name)?.branch ?? -1;

/**  / 。「」， ±2 。 */
const prevBranch = (b: number) => (b + 11) % 12;
const nextBranch = (b: number) => (b + 1) % 12;

const majorCount = (c: ZiweiChart, b: number): number =>
  palaceAt(c, b).stars.filter(s => s.type === 'major').length;

// ──────────────────  ──────────────────

export interface DingFuGe {
  /**  1-6 */
  no: number;
  name: string;
  /** （「Điền Trạch Cung」） */
  note: string;
  status: GeStatus;
  /** status  unreachable ；derivable  */
  why?: string;
  /** （） */
  inProject: ProjectVerdict;
  /** ；status  unreachable  */
  fn?: (c: ZiweiChart) => boolean;
}

// ──────────────────  ──────────────────

export const DING_FU_GE: DingFuGe[] = [
  {
    no: 1,
    name: '财荫夹印',
    note: '相守命，武梁来夹是也，Điền Trạch Cung亦然',
    status: 'unreachable',
    inProject: 'none',
    why:
      '注文要求Vũ Khúc、Thiên Lương分居Thiên Tướng两侧。Thiên Lương恒在Thiên Tướng后一宫（相→梁 delta 恒 1，' +
      '2,304 盘实测无一例外），这一半可满足；但Vũ Khúc与Thiên Tướng的宫距只取偶数' +
      '（delta ∈ {0,2,4,6,8,10}，实测），Vũ Khúc永不能在Thiên Tướng相邻宫——「夹」的那一半' +
      '无解。「Điền Trạch Cung亦然」只是把Mệnh Cung换成Điền Trạch Cung，几何约束不变，同样无解。' +
      '财＝Vũ Khúc（财星），荫＝Thiên Lương（荫星），印＝Thiên Tướng。',
  },
  {
    no: 2,
    name: '日月夹财',
    note: '武守命，日月来夹是也，Tài Bạch Cung亦然',
    status: 'derivable',
    inProject: 'none',
    // ：Thái Dương→Vũ Khúc delta  1（Thái DươngVũ Khúc），「」
    // ；「」（2,304  32 ，1.39%）。
    fn: c => {
      const wu = starBranch(c, 'Vũ Khúc');
      if (wu < 0) return false;
      const jia = (palace: number): boolean =>
        has(c, prevBranch(palace), 'Thái Âm') && has(c, nextBranch(palace), 'Thái Dương');
      // ：Vũ Khúc；：Vũ KhúcTài Bạch Cung
      const mingFu = c.mingGongBranch === wu && jia(wu);
      const caiFu = palaceBranch(c, '财帛') === wu && jia(wu);
      return mingFu || caiFu;
    },
    why:
      '可达，但形态唯一：Thái Dương恒在Vũ Khúc后一宫（delta 恒 1），注文「日月来夹」在安星上' +
      '只能是「Thái Âm居前一宫、Thái Dương居后一宫」。「Tài Bạch Cung亦然」为注文自带的扩展读法，一并实现。',
  },
  {
    no: 3,
    name: '财禄夹马',
    note: '马守命，武禄来夹是也，逢生旺尤妙',
    status: 'derivable',
    inProject: 'none',
    // ：Lộc TồnThiên Mã（：Thiên Mã，
    // Lộc Tồn），（b+1）、Vũ Khúc（b-1）。
    fn: c => {
      const b = c.mingGongBranch;
      if (!has(c, b, 'Thiên Mã')) return false;
      return has(c, prevBranch(b), 'Vũ Khúc') && has(c, nextBranch(b), 'Lộc Tồn');
    },
    why:
      '可达但极稀（12,900 盘 26 例，0.20%），且形态唯一：Lộc Tồn永不在Thiên Mã前一宫，' +
      '「武禄来夹」只能是Lộc Tồn居后、Vũ Khúc居前。注文「逢生旺尤妙」为加分项，非成立条件，不并入主判。',
  },
  {
    no: 4,
    name: '荫印拱身',
    note: '身临田宅，梁相拱冲是也，勿坐空亡',
    status: 'unreachable',
    inProject: 'none',
    why:
      'Thiên Lương恒在Thiên Tướng后一宫（相邻星对）。「拱」位是Điền Trạch Cung +4/+8，「冲」位是 +6，' +
      '三个位置两两相隔至少 2 宫，相邻两星不可能同时落入——「拱」读法（同入三方）、' +
      '「冲」读法（一拱一冲）、以及宽容读法（同入三方四正）在安星上全部无解。' +
      '与〈定贵局〉财印夹禄、〈定富局〉财荫夹印同属「梁相夹/拱」家族，全部不可达。',
  },
  {
    no: 5,
    name: '日月照璧',
    note: '日月临Điền Trạch Cung是也，喜居墓库',
    status: 'derivable',
    inProject: 'none',
    // 、（），「」。
    fn: c => {
      const tz = palaceBranch(c, '田宅');
      if (tz < 0) return false;
      return has(c, tz, 'Thái Dương') && has(c, tz, 'Thái Âm');
    },
    why:
      '日月同宫只出现在丑、未两宫，恰为「墓库」，注文「喜居墓库」一句与安星恒等式' +
      '完全自洽，无需另判。',
  },
  {
    no: 6,
    name: '金灿光辉',
    note: 'Thái Dương单守，命在午宫是也',
    status: 'derivable',
    inProject: 'none',
    fn: c => c.mingGongBranch === 6 && has(c, 6, 'Thái Dương') && majorCount(c, 6) === 1,
  },
];

// ──────────────────  ──────────────────

export interface DingFuHit {
  no: number;
  name: string;
  note: string;
  status: GeStatus;
}

/**
 * 〈〉。unreachable ；。
 */
export function detectDingFu(chart: ZiweiChart): DingFuHit[] {
  const out: DingFuHit[] = [];
  for (const g of DING_FU_GE) {
    if (!g.fn) continue;
    if (g.fn(chart)) {
      out.push({ no: g.no, name: g.name, note: g.note, status: g.status });
    }
  }
  return out;
}

/** （ unreachable） */
export const DING_FU_JUDGEABLE = DING_FU_GE.filter(g => !!g.fn).length;

/**  */
export const DING_FU_UNREACHABLE = DING_FU_GE.filter(g => g.status === 'unreachable');
