/**
 *  /  —— 
 *
 * （2026-08-12）：
 *   ，。
 *
 * ── （，）──────────────────────────────
 *   「，LNSQX 」。，
 *   ：【】，、；
 *    /  /  /  /  /  ，。
 *
 * （，）：
 *
 *    —— ，
 *        g = 1..12： = 13 -  + g， > 12  -12
 *       「，」。 LNSQX （）。
 *
 *    ——  LNJQX 
 *        s = 1..12： LNJQX[s][]
 *       「 s  LNJQX[][]」。
 *
 *   ★ 【】，【】：
 *     （ /  /  /  / ）：
 *          → ()， ()
 *          → ()， ()
 *     ，
 *     ；（）。
 *
 * ：【】(1= … 12=)。：
 *   LNJQX  = （→、→、→、→）12/12 ；
 *   Thiên Mã、Hoa CáiHoa Cái、Hàm TrìHàm Trì。。
 *
 *  0-11 （0=）。
 *
 * Bác Sĩ（2026-08-14 ）：Lộc Tồn，、；。
 */

import { LUCUN_TABLE } from './constants';

/** ，。 0-11 = 。 */
export const JIANG_QIAN_SHEN = [
  '将星', '攀鞍', '岁驿', '息神', 'Hoa Cái', '劫煞',
  '灾煞', '天煞', '指背', 'Hàm Trì', '月煞', '亡神',
] as const;

/** ，。 0-11 = 。
 *  7 「」（），「Đại Hao」——Đại Hao。 */
export const SUI_QIAN_SHEN = [
  '岁建', '晦气', '丧门', '贯索', '官符', 'Tiểu Hao',
  '岁破', 'Long Đức', '白虎', 'Thiên Đức', '吊客', 'Bệnh Phù',
] as const;

/**
 * Bác Sĩ。：Bác Sĩ。
 * Lộc Tồn；、。（Lộc Tồn）。
 */
export const BOSHI_SHEN = [
  'Bác Sĩ', 'Lực Sĩ', 'Thanh Long', 'Tiểu Hao', 'Tướng Quân', 'Tấu Thư',
  'Phi Liêm', 'Hỷ Thần', 'Bệnh Phù', 'Đại Hao', 'Phục Binh', '官符',
] as const;

/**
 * （0-11 ）—— 。
 * →、→、→、→，。
 * anchorBranch （）。
 */
export function jiangXingBranch(anchorBranch: number): number {
  const b = ((anchorBranch % 12) + 12) % 12;
  // (0)/(4)/(8) → (0)；(1)/(5)/(9) → (9)；
  // (2)/(6)/(10) → (6)；(3)/(7)/(11) → (3)
  return [0, 9, 6, 3][b % 4];
}

/**
 * ： 12 ， = （0-11）， = （0-11，0=）。
 * ，。
 */
export function jiangQianShenByBranch(anchorBranch: number): number[] {
  const start = jiangXingBranch(anchorBranch);
  const out = new Array<number>(12);
  for (let shen = 0; shen < 12; shen++) out[(start + shen) % 12] = shen;
  return out;
}

/**
 * ： 12 ， = （0-11）， = （0-11，0=）。
 *  anchorBranch ，。
 */
export function suiQianShenByBranch(anchorBranch: number): number[] {
  const a = ((anchorBranch % 12) + 12) % 12;
  const out = new Array<number>(12);
  for (let shen = 0; shen < 12; shen++) out[(a + shen) % 12] = shen;
  return out;
}

/** ：。 */
export function jiangQianShenName(anchorBranch: number, palaceBranch: number): string {
  return JIANG_QIAN_SHEN[jiangQianShenByBranch(anchorBranch)[((palaceBranch % 12) + 12) % 12]];
}

/** ：。 */
export function suiQianShenName(anchorBranch: number, palaceBranch: number): string {
  return SUI_QIAN_SHEN[suiQianShenByBranch(anchorBranch)[((palaceBranch % 12) + 12) % 12]];
}

/** ，。 calcYinYangGender 。 */
export function boshiReverse(yearStem: number, gender: 'male' | 'female'): boolean {
  const yangStem = ((yearStem % 10) + 10) % 10 % 2 === 0;
  return yangStem !== (gender === 'male');
}

/**
 * Bác Sĩ： 12 ， = （0-11）， = （0-11，0=Bác Sĩ）。
 *  = Lộc Tồn。
 */
export function boshiShenByStem(yearStem: number, gender: 'male' | 'female'): number[] {
  const start = LUCUN_TABLE[((yearStem % 10) + 10) % 10];
  const reverse = boshiReverse(yearStem, gender);
  const out = new Array<number>(12);
  for (let shen = 0; shen < 12; shen++) {
    const branch = reverse ? (start - shen + 12) % 12 : (start + shen) % 12;
    out[branch] = shen;
  }
  return out;
}

export function boshiShenName(
  yearStem: number, gender: 'male' | 'female', palaceBranch: number,
): string {
  return BOSHI_SHEN[boshiShenByStem(yearStem, gender)[((palaceBranch % 12) + 12) % 12]];
}

/**
 *  —— 
 *
 *  t()：
 * 「→」，——
 * 「」（ 23 ），【Thất Sát】
 * （「」= Liêm TrinhThất Sát）， General Star 。。
 *
 * 2026-08-12  Đại Hao//Bát Tọa （， 25 
 * ），；，
 * 。
 *
 * ：（ /api/interpret  "Keep  proper nouns as pinyin+English"）。
 */
export const SHIER_SHEN_EN: Record<string, string> = {
  // （ = ；Đại Hao / Bác Sĩ）
  '岁建': 'Sui Jian', '晦气': 'Hui Qi', '丧门': 'Sang Men', '贯索': 'Guan Suo',
  '官符': 'Guan Fu', 'Tiểu Hao': 'Xiao Hao', '岁破': 'Sui Po', 'Đại Hao': 'Da Hao', 'Long Đức': 'Long De',
  '白虎': 'Bai Hu', 'Thiên Đức': 'Tian De', '吊客': 'Diao Ke', 'Bệnh Phù': 'Bing Fu',
  // 
  '将星': 'Jiang Xing', '攀鞍': 'Pan An', '岁驿': 'Sui Yi', '息神': 'Xi Shen',
  'Hoa Cái': 'Hua Gai', '劫煞': 'Jie Sha', '灾煞': 'Zai Sha', '天煞': 'Tian Sha',
  '指背': 'Zhi Bei', 'Hàm Trì': 'Xian Chi', '月煞': 'Yue Sha', '亡神': 'Wang Shen',
  // Bác Sĩ（）
  'Bác Sĩ': 'Bo Shi', 'Lực Sĩ': 'Li Shi', 'Thanh Long': 'Qing Long', 'Tướng Quân': 'Jiang Jun',
  'Tấu Thư': 'Zou Shu', 'Phi Liêm': 'Fei Lian', 'Hỷ Thần': 'Xi Shen', 'Phục Binh': 'Fu Bing',
};

/** ；， undefined。 */
export function shierShenLabel(name: string, lang: string): string {
  return lang === 'en' ? (SHIER_SHEN_EN[name] ?? name) : name;
}
