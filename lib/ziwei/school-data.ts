/**
 *  Tử Vi
 *
 * ：，
 *
 * ：「」，
 *
 * （****）：
 *    ID：1-based，0 （ [0] ）
 *   （）：1-based「」——1=, 2=, 3=, 4=, 5=, 6=, 7=, 8=, 9=, 10=, 11=, 12=
 *     （★ 2026-06-20 ：「1=」； SB ， col = branchIdx(0)+1， schoolStarBrightness）
 *   ：1=, 2=, 3=, 4=, 5=, 6=, 7=；0=（0 ）
 *     （★ 2026-06-20 ：「1=…7=」， BRIGHTNESS_NUM_TO_CN）
 */

import { SCHOOL_AX } from './school-tables.generated';

// ───  ID →  （ ID，）─────────
export const SCHOOL_STAR_ID_TO_NAME: Record<number, string> = {
  // 14 （Tử Vi 6 + Thiên Phủ 8）
  1: 'Tử Vi', 2: 'Thiên Cơ', 3: 'Thái Dương', 4: 'Vũ Khúc', 5: 'Thiên Đồng', 6: 'Liêm Trinh',
  7: 'Thiên Phủ', 8: 'Thái Âm', 9: 'Tham Lang', 10: 'Cự Môn', 11: 'Thiên Tướng', 12: 'Thiên Lương',
  13: 'Thất Sát', 14: 'Phá Quân',
  // 
  15: 'Văn Xương', 16: 'Văn Khúc', 17: 'Tả Phụ', 18: 'Hữu Bật', 19: 'Thiên Khôi', 20: 'Thiên Việt',
  //  + 
  21: 'Lộc Tồn', 22: 'Thiên Mã', 23: 'Hỏa Tinh', 24: 'Linh Tinh', 25: 'Kình Dương', 26: 'Đà La',
  27: 'Địa Không', 28: 'Địa Kiếp',
  // （2026-06-20 ： = SB  ID； iztro， 24/24 ）
  29: 'Thiên Phúc', 30: 'Thiên Quan', 31: 'Thiên Hình', 32: 'Bát Tọa', 33: 'Tam Đài', 34: 'Thiên Tài',
  37: 'Thiên Không', 38: 'Thiên Diêu', 39: 'Thiên Khốc', 40: 'Thiên Hỷ', 41: 'Thiên Hư', 42: 'Thiên Quý', 43: 'Thiên Thọ',
  45: 'Thiên Đức', 48: 'Cô Thần', 51: 'Hồng Loan',
  52: 'Ân Quang', 53: 'Phá Toái', 55: 'Hoa Cái', 56: 'Giải Thần', 57: 'Quả Tú', 58: 'Phượng Các',
  59: 'Phi Liêm', 60: 'Long Trì', 62: 'Đại Hao', 64: 'Thiên Sứ', 65: 'Thiên Thương',
  77: 'Tiệt Không',
  78: '副旬',
  79: '年解', 80: 'Âm Sát', 81: 'Long Đức', 82: 'Hàm Trì',
  // ★ 2026-10-20  5 （ 1  +  4 ， 5 、）：
  //   31Thiên Hình、38Thiên Diêu、40Thiên Hỷ ；Đại Hao 46→62（46 ，Đại Hao；62 Nguyệt Đức，Nguyệt Đức）；
  //   Giải Thần 50→56（50 ）；Nguyệt Đức（5 ，）。 / Tuần Không Tiệt Không 77 /  78 ， SCHOOL_NAME_ALIAS。
  // ✅ 2026-06-20 :Tam Đài33=/Thiên Không37=/Thiên Sứ64= ( agent 3)。
  // ⚠️ ( full diff ,)：
  //   38Thiên Trù(·38=)、64Phong CáoThiên Sứ。
  //   （10-20：38 Thiên Diêu，5  5/5；Thiên Trù、。）
  // ★ 2026-08-14：46Đại Hao；77Tiệt Không/；78Tuần Không。
};

// ─── （Mệnh Cung 1-12 = ）──────────────────────
//  ID  = [0,9,10,21,16,6,4,14,4,6,16,21,10]
//  1-12 = （Mệnh Cung）
// **""，！** 1=, 2=, ..., 12=
export const SCHOOL_MING_ZHU_BY_DIZHI: Record<number, string> = {
  1: 'Tham Lang',   // 
  2: 'Cự Môn',   // 
  3: 'Lộc Tồn',   // 
  4: 'Văn Khúc',   // 
  5: 'Liêm Trinh',   // 
  6: 'Vũ Khúc',   // 
  7: 'Phá Quân',   // 
  8: 'Vũ Khúc',   // 
  9: 'Liêm Trinh',   // 
  10: 'Văn Khúc',  // 
  11: 'Lộc Tồn',  // 
  12: 'Cự Môn',  // 
};

// ─── （ 1-12 = ）─────────────────────
//  ID  = [0,23,11,12,5,15,2,23,11,12,5,15,2]
export const SCHOOL_SHEN_ZHU_BY_DIZHI: Record<number, string> = {
  1: 'Hỏa Tinh',   // 
  2: 'Thiên Tướng',   // 
  3: 'Thiên Lương',   // 
  4: 'Thiên Đồng',   // 
  5: 'Văn Xương',   // 
  6: 'Thiên Cơ',   // 
  7: 'Hỏa Tinh',   // （）
  8: 'Thiên Tướng',   // （）
  9: 'Thiên Lương',   // （）
  10: 'Thiên Đồng',  // （）
  11: 'Văn Xương',  // （）
  12: 'Thiên Cơ',  // （）
};

// ─── （Mệnh Cung × Mệnh Cung → ）─────────────────────────
//  WXJS (6×7 )
// ：Mệnh Cung（1-6，）
// ：Mệnh Cung（1-5）
// ：2=, 3=, 4=, 5=, 6=
export const SCHOOL_WUXING_JU_TABLE: number[][] = [
  [0, 0, 0, 0, 0, 0, 0],
  [0, 2, 6, 3, 5, 4, 6],
  [0, 6, 5, 4, 3, 2, 5],
  [0, 5, 3, 2, 4, 6, 3],
  [0, 3, 4, 6, 2, 5, 4],
  [0, 4, 2, 5, 6, 3, 2],
];

// ─── （ 5 ）────────────────────────────────────────
//  SHB ()
//  1-10 = 
//  [0, Hóa LộcID, Hóa QuyềnID, Hóa KhoaID, Hóa KỵID]
export const SCHOOL_SIHUA_DEFAULT: number[][] = [
  [0, 0, 0, 0, 0],
  [0, 6, 14, 4, 3],    // : Liêm Trinh6, Phá Quân14, Vũ Khúc4, Thái Dương3
  [0, 2, 12, 1, 8],    // : Thiên Cơ2, Thiên Lương12, Tử Vi1, Thái Âm8
  [0, 5, 2, 15, 6],    // : Thiên Đồng5, Thiên Cơ2, Văn Xương15, Liêm Trinh6
  [0, 8, 5, 2, 10],    // : Thái Âm8, Thiên Đồng5, Thiên Cơ2, Cự Môn10
  [0, 9, 8, 18, 2],    // : Tham Lang9, Thái Âm8, Hữu Bật18, Thiên Cơ2
  [0, 4, 9, 12, 16],   // : Vũ Khúc4, Tham Lang9, Thiên Lương12, Văn Khúc16
  [0, 3, 4, 8, 5],     // : Thái Dương3, Vũ Khúc4, Thái Âm8, Thiên Đồng5  ← （ iztro ）
  [0, 10, 3, 16, 15],  // : Cự Môn10, Thái Dương3, Văn Khúc16, Văn Xương15
  [0, 12, 1, 17, 4],   // : Thiên Lương12, Tử Vi1, Tả Phụ17, Vũ Khúc4
  [0, 14, 10, 8, 9],   // : Phá Quân14, Cự Môn10, Thái Âm8, Tham Lang9
];

// ─── （）─────────────────────────────────────
export const SCHOOL_SIHUA_GENG_VARIANTS = {
  GYWYT: [0, 3, 4, 8, 5],   // （）
  GYWTY: [0, 3, 4, 5, 8],   // （）
  GYWFT: [0, 3, 4, 7, 5],   // 
  GYWFX: [0, 3, 4, 7, 11],  // 
  GYWTX: [0, 3, 4, 5, 11],  // 
} as const;

// ─── （Tử ViThiên Phủ）────────────────────────────────────
//  [0,5,4,3,2,1,12,11,10,9,8,7,6]
// Tử Vi X  → Thiên Phủ [X] 
export const SCHOOL_ZIWEI_TIANFU_PAIR: number[] = [
  0, 5, 4, 3, 2, 1, 12, 11, 10, 9, 8, 7, 6,
];

// ─── 14 （4 ，）────────────────────────────────────
// ：[ ID][ ID] (1-based, [0][*]  [*][0] )
//  14 （）； 85 
//
// ：0=, 1=, 2=, 3=, 4=, 5=, 6=, 7=

export type BrightnessSchool = 'QS' | 'XD1' | 'ZZ' | 'XD2';

// （《Tử Vi》）
export const SCHOOL_BRIGHTNESS_QS: number[][] = [
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],     // [0] 
  [0, 5, 1, 2, 2, 3, 2, 1, 1, 2, 2, 3, 2],     // Tử Vi
  [0, 1, 7, 3, 2, 4, 5, 1, 7, 3, 2, 4, 5],     // Thiên Cơ
  [0, 7, 6, 2, 1, 2, 2, 2, 3, 3, 5, 6, 7],     // Thái Dương
  [0, 2, 1, 3, 4, 1, 5, 2, 1, 3, 4, 1, 5],     // Vũ Khúc
  [0, 2, 6, 4, 5, 5, 1, 7, 6, 2, 5, 5, 1],     // Thiên Đồng
  [0, 5, 4, 1, 5, 4, 7, 5, 4, 1, 5, 4, 7],     // Liêm Trinh
  [0, 1, 1, 1, 3, 1, 3, 2, 1, 3, 2, 1, 3],     // Thiên Phủ
  [0, 1, 1, 2, 7, 7, 7, 6, 6, 4, 2, 2, 1],     // Thái Âm
  [0, 2, 1, 5, 4, 1, 7, 2, 1, 5, 4, 1, 7],     // Tham Lang
  [0, 2, 6, 1, 1, 7, 2, 2, 6, 1, 1, 7, 2],     // Cự Môn
  [0, 1, 1, 1, 7, 3, 3, 1, 3, 1, 7, 3, 3],     // Thiên Tướng
  [0, 1, 2, 1, 1, 1, 3, 1, 2, 7, 3, 1, 7],     // Thiên Lương
  [0, 2, 1, 1, 2, 1, 5, 2, 1, 1, 2, 1, 5],     // Thất Sát
  [0, 1, 2, 3, 7, 2, 5, 1, 2, 3, 7, 2, 5],     // Phá Quân
];

//  1（ fallback）
export const SCHOOL_BRIGHTNESS_XD1: number[][] = [
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 5, 1, 1, 2, 3, 2, 1, 1, 2, 2, 3, 2],     // Tử Vi
  [0, 1, 7, 3, 2, 4, 5, 1, 7, 3, 2, 4, 5],     // Thiên Cơ
  [0, 7, 6, 2, 1, 2, 2, 1, 3, 4, 5, 7, 7],     // Thái Dương
  [0, 2, 1, 3, 4, 1, 5, 2, 1, 3, 4, 1, 5],     // Vũ Khúc
  [0, 2, 6, 4, 1, 5, 1, 7, 6, 2, 5, 5, 1],     // Thiên Đồng
  [0, 5, 4, 1, 5, 4, 7, 5, 4, 1, 5, 4, 7],     // Liêm Trinh
  [0, 1, 1, 1, 3, 2, 3, 2, 1, 3, 2, 2, 3],     // Thiên Phủ
  [0, 1, 1, 6, 7, 7, 7, 7, 5, 4, 2, 2, 1],     // Thái Âm
  [0, 2, 1, 5, 3, 1, 7, 2, 1, 5, 4, 1, 7],     // Tham Lang
  [0, 2, 6, 1, 1, 5, 5, 2, 5, 1, 1, 5, 2],     // Cự Môn
  [0, 1, 1, 1, 7, 5, 3, 3, 3, 1, 7, 3, 3],     // Thiên Tướng
  [0, 1, 2, 1, 2, 1, 7, 1, 2, 7, 3, 1, 7],     // Thiên Lương
  [0, 2, 1, 1, 2, 3, 5, 2, 1, 1, 2, 1, 5],     // Thất Sát
  [0, 1, 2, 3, 7, 2, 5, 1, 2, 3, 7, 2, 5],     // Phá Quân
];

// 
export const SCHOOL_BRIGHTNESS_ZZ: number[][] = [
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 3, 1, 1, 2, 5, 2, 1, 1, 2, 3, 4, 2],
  [0, 1, 5, 2, 2, 1, 3, 1, 5, 3, 2, 1, 3],
  [0, 5, 5, 2, 1, 2, 2, 1, 3, 4, 4, 5, 5],
  [0, 2, 1, 4, 5, 1, 3, 2, 1, 3, 2, 1, 3],
  [0, 2, 5, 4, 1, 3, 1, 5, 5, 2, 3, 3, 1],
  [0, 3, 2, 1, 4, 2, 5, 3, 1, 1, 3, 2, 5],
  [0, 1, 1, 1, 3, 1, 3, 2, 1, 3, 5, 1, 2],
  [0, 1, 1, 4, 5, 4, 5, 5, 3, 3, 2, 2, 1],
  [0, 2, 1, 3, 4, 1, 5, 2, 1, 3, 3, 1, 5],
  [0, 2, 2, 1, 1, 3, 3, 2, 5, 1, 1, 2, 2],
  [0, 1, 1, 1, 5, 2, 3, 2, 4, 1, 5, 4, 3],
  [0, 1, 2, 1, 1, 2, 5, 1, 2, 5, 4, 2, 5],
  [0, 2, 1, 1, 5, 2, 3, 2, 2, 1, 4, 1, 3],
  [0, 1, 2, 5, 2, 2, 4, 1, 1, 5, 5, 2, 3],
];

//  2
export const SCHOOL_BRIGHTNESS_XD2: number[][] = [
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 4, 1, 1, 2, 4, 2, 1, 1, 2, 3, 5, 2],
  [0, 1, 5, 2, 2, 2, 3, 1, 5, 2, 2, 2, 3],
  [0, 5, 5, 2, 1, 2, 2, 1, 2, 3, 3, 5, 5],
  [0, 2, 1, 3, 5, 1, 3, 2, 1, 3, 2, 1, 3],
  [0, 2, 5, 3, 1, 2, 1, 5, 5, 2, 3, 3, 1],
  [0, 3, 2, 1, 4, 2, 5, 3, 1, 1, 3, 2, 5],
  [0, 2, 1, 1, 3, 1, 2, 2, 1, 2, 3, 1, 2],
  [0, 1, 1, 5, 5, 5, 5, 5, 5, 2, 2, 1, 1],
  [0, 2, 1, 3, 2, 1, 5, 2, 1, 3, 2, 1, 5],
  [0, 2, 5, 1, 2, 5, 1, 2, 5, 1, 2, 5, 1],
  [0, 1, 1, 1, 5, 2, 3, 2, 3, 1, 5, 5, 3],
  [0, 1, 2, 1, 1, 2, 5, 1, 2, 5, 3, 2, 5],
  [0, 2, 2, 1, 5, 1, 3, 2, 2, 1, 3, 1, 3],
  [0, 1, 1, 5, 2, 2, 3, 1, 1, 5, 5, 2, 3],
];

/**  */
export function getSchoolBrightnessTable(school: BrightnessSchool = 'XD1'): number[][] {
  switch (school) {
    case 'QS': return SCHOOL_BRIGHTNESS_QS;
    case 'XD1': return SCHOOL_BRIGHTNESS_XD1;
    case 'ZZ': return SCHOOL_BRIGHTNESS_ZZ;
    case 'XD2': return SCHOOL_BRIGHTNESS_XD2;
  }
}

/**  → 。
 *  ★ 2026-06-20 ： `{0,1,2,3,4,5,6,7}` （「」「」），
 *  。（ 19/19 ）：1=…7=，0=（）。 */
export const BRIGHTNESS_NUM_TO_CN: Record<number, string> = {
  1: 'Miếu', 2: 'Vượng', 3: 'Đắc', 4: 'Lợi', 5: 'Bình', 6: 'Bất', 7: 'Hãm',
};

/** ★ 2026-06-20 ZZ()/XD2()  5 （ QS 7  + ZZ 5 ，XD1  QS、XD2  ZZ）：
 *  1 2 3 4 5。：ZZ  QS (1=/2=/3=/5=)。
 *  ★★ 4  agent 「」〔〕，2026-06-20 =「」：
 *     () Tử Vi@ 「」， 12  26/27 () → 「」 27/27。「」。
 *  Thái Dương=/=、Thái Âm=/=  7/7 。 */
export const BRIGHTNESS_NUM_TO_CN_5: Record<number, string> = {
  1: 'Miếu', 2: 'Vượng', 3: 'Bình', 4: '闲', 5: 'Hãm',
};

/** 「→」：QS/XD1 = 7 ；ZZ/XD2 = 5 。 */
export const BRIGHTNESS_NUM_TO_CN_BY_SCHOOL: Record<BrightnessSchool, Record<number, string>> = {
  QS: BRIGHTNESS_NUM_TO_CN, XD1: BRIGHTNESS_NUM_TO_CN,
  ZZ: BRIGHTNESS_NUM_TO_CN_5, XD2: BRIGHTNESS_NUM_TO_CN_5,
};

/**
 * （ 1=...12=） iztro 
 * iztro ：[,,,,,,,,,,,]
 *
 *  14  → 12  map
 */
export function schoolBrightnessTableToIztroFormat(
  school: BrightnessSchool,
): Record<string, string[]> {
  const table = getSchoolBrightnessTable(school);
  const starIds = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14];
  const result: Record<string, string[]> = {};

  for (const sid of starIds) {
    const row = table[sid];
    if (!row) continue;
    const name = SCHOOL_STAR_ID_TO_NAME[sid];
    if (!name) continue;
    //  1-12 ()；iztro  0-11 () —  row.slice(1) 
    result[name] = row.slice(1, 13).map((v) => BRIGHTNESS_NUM_TO_CN[v] ?? '');
  }
  return result;
}

// ─── （： +  +  + ， SCHOOL_STAR_ID_TO_NAME ）──────────
// ★ 2026-06-20 ：、 XD1，。
//    =  = （）， SB_QS （），
//   「→」 + 「」。 19/19。

//  →  ID（SCHOOL_STAR_ID_TO_NAME ）
const SCHOOL_NAME_TO_ID: Record<string, number> = {};
for (const k in SCHOOL_STAR_ID_TO_NAME) SCHOOL_NAME_TO_ID[SCHOOL_STAR_ID_TO_NAME[Number(k)]] = Number(k);
// ★ 2026-10-20 ：Tiệt Không 77、Tuần Không 78（5 ；
//    ID，、）
const SCHOOL_NAME_ALIAS: Record<string, number> = { '副截': 77, 'Tuần Không': 78 };
for (const [n, id] of Object.entries(SCHOOL_NAME_ALIAS)) SCHOOL_NAME_TO_ID[n] = id;

const SB_BY_SCHOOL: Record<BrightnessSchool, readonly (readonly number[])[]> = {
  QS: SCHOOL_AX.SB_QS, XD1: SCHOOL_AX.SB_XD1, ZZ: SCHOOL_AX.SB_ZZ, XD2: SCHOOL_AX.SB_XD2,
};

/**
 * 。， undefined（ /  0）。
 * ★  school='QS'（）：「」「」（）。
 *   ：SB 「」（=1…=12）， branchIdx  0， col = branchIdx + 1。
 *   ：SB_QS + BRIGHTNESS_NUM_TO_CN + ， 19/19（10  + 5  + 4 ）。
 * @param branchIdx ， 0（=0…=11）
 */
export function schoolStarBrightness(
  starName: string,
  branchIdx: number,
  school: BrightnessSchool = 'QS',
): string | undefined {
  const id = SCHOOL_NAME_TO_ID[starName];
  if (id == null) return undefined;
  const v = SB_BY_SCHOOL[school]?.[id]?.[branchIdx + 1]; // 
  if (v == null || v === 0) return undefined;            // 0 = ，
  return BRIGHTNESS_NUM_TO_CN_BY_SCHOOL[school][v];       // ：QS/XD1=7，ZZ/XD2=5
}

// ─── （24 ，）─────────────────────────────
// ：[index][value0, value1] ( 12 ，1-12 )

//  （ 1-6）
export const SCHOOL_CHANGSHENG_QIDIAN: number[][] = [
  [0, 0], [11, 5], [10, 6], [9, 7], [8, 8], [7, 9],
  [6, 10], [5, 11], [4, 12], [3, 1], [2, 2], [1, 3], [12, 4],
];

// ⚠️【2026-05-30 】「」(HL =  HuoLing，Hồng Loan HongLuan)。
//   :4 (Hồng LoanThiên Hỷ 12 );+， iztro Hỏa TinhLinh Tinh 26/26 。
//   Hồng LoanThiên Hỷ。、， school-tables.generated.ts 。
// Hồng LoanThiên Hỷ（ 1-12）— ❌ 
export const SCHOOL_HONGLUAN_TIANXI: number[][] = [
  [0, 0], [3, 11], [4, 11], [2, 4], [10, 11], [3, 11],
  [4, 11], [2, 4], [10, 11], [3, 11], [4, 11], [2, 4], [10, 11],
];

// Cô ThầnQuả Tú（ 1-12）
export const SCHOOL_GUCHEN_GUASU: number[][] = [
  [0, 0], [3, 11], [3, 11], [6, 2], [6, 2], [6, 2],
  [9, 5], [9, 5], [9, 5], [12, 8], [12, 8], [12, 8], [3, 11],
];

// Tiệt Không（ 1-10，4 ）
export const SCHOOL_JIEKONG_VARIANTS = {
  v1: [0, 9, 7, 5, 3, 1, 10, 8, 6, 4, 2],           // 
  v2: [[0, 0], [9, 10], [8, 7], [5, 6], [4, 3], [1, 2], [10, 9], [7, 8], [6, 5], [3, 4], [2, 1]], // （）
  v3: [0, 9, 7, 5, 3, 11, 10, 8, 6, 4, 12],         // 
} as const;

// Tuần Không（ 1-10）
export const SCHOOL_XUNKONG: number[] = [0, 3, 1, 11, 9, 7, 5, 3, 1, 11, 9, 7, 5];

// Thiên Diêu（ 1-12）
export const SCHOOL_TIANYAO: number[] = [0, 11, 6, 5, 3, 8, 4, 12, 8, 3, 7, 11, 3];

// Thiên Vu（ 1-12）
export const SCHOOL_TIANWU: number[] = [0, 6, 9, 3, 12, 6, 9, 3, 12, 6, 9, 3, 12];

// Giải Thần（ 1-12）
export const SCHOOL_JIESHEN: number[] = [0, 9, 9, 11, 11, 1, 1, 3, 3, 5, 5, 7, 7];

// ⚠️【2026-05-30 】「Phi Liêm」(FL，)，Phong Cáo;Phong Cáo FG 。
// Phong Cáo（ 1-12）— ❌ Phi Liêm，， school-tables.generated.ts 
export const SCHOOL_FENGGAO: number[] = [0, 9, 10, 11, 6, 7, 8, 3, 4, 5, 12, 1, 2];

// Phá Toái（ 1-12）
export const SCHOOL_POSUI: number[] = [0, 6, 2, 10, 6, 2, 10, 6, 2, 10, 6, 2, 10];

// Hoa Cái（ 1-12）
export const SCHOOL_HUAGAI: number[] = [0, 5, 2, 11, 8, 5, 2, 11, 8, 5, 2, 11, 8];

// Hàm Trì（ 1-12）
export const SCHOOL_XIANCHI: number[] = [0, 10, 7, 4, 1, 10, 7, 4, 1, 10, 7, 4, 1];

// Thiên Trù（ 1-10）
export const SCHOOL_TIANCHU: number[] = [0, 6, 7, 1, 6, 7, 9, 3, 7, 10, 12];

// ───  ──────────────────────────────────────────────────────────
//  12 （× 12×12）
export const SCHOOL_LIUNIAN_SUIQIAN: number[][] = [
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
  [0, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 1],
  [0, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 1, 2],
  [0, 4, 5, 6, 7, 8, 9, 10, 11, 12, 1, 2, 3],
  [0, 5, 6, 7, 8, 9, 10, 11, 12, 1, 2, 3, 4],
  [0, 6, 7, 8, 9, 10, 11, 12, 1, 2, 3, 4, 5],
  [0, 7, 8, 9, 10, 11, 12, 1, 2, 3, 4, 5, 6],
  [0, 8, 9, 10, 11, 12, 1, 2, 3, 4, 5, 6, 7],
  [0, 9, 10, 11, 12, 1, 2, 3, 4, 5, 6, 7, 8],
  [0, 10, 11, 12, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  [0, 11, 12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
  [0, 12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
];

//  12 （× 12×12）
export const SCHOOL_LIUNIAN_JIANGQIAN: number[][] = [
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 1, 10, 7, 4, 1, 10, 7, 4, 1, 10, 7, 4],
  [0, 2, 11, 8, 5, 2, 11, 8, 5, 2, 11, 8, 5],
  [0, 3, 12, 9, 6, 3, 12, 9, 6, 3, 12, 9, 6],
  [0, 4, 1, 10, 7, 4, 1, 10, 7, 4, 1, 10, 7],
  [0, 5, 2, 11, 8, 5, 2, 11, 8, 5, 2, 11, 8],
  [0, 6, 3, 12, 9, 6, 3, 12, 9, 6, 3, 12, 9],
  [0, 7, 4, 1, 10, 7, 4, 1, 10, 7, 4, 1, 10],
  [0, 8, 5, 2, 11, 8, 5, 2, 11, 8, 5, 2, 11],
  [0, 9, 6, 3, 12, 9, 6, 3, 12, 9, 6, 3, 12],
  [0, 10, 7, 4, 1, 10, 7, 4, 1, 10, 7, 4, 1],
  [0, 11, 8, 5, 2, 11, 8, 5, 2, 11, 8, 5, 2],
  [0, 12, 9, 6, 3, 12, 9, 6, 3, 12, 9, 6, 3],
];

/**
 * 
 *  dev ，
 */
export function validateSchoolData(): { ok: boolean; errors: string[] } {
  const errors: string[] = [];

  //  12 
  if (Object.keys(SCHOOL_MING_ZHU_BY_DIZHI).length !== 12) {
    errors.push(`MING_ZHU expected 12 entries, got ${Object.keys(SCHOOL_MING_ZHU_BY_DIZHI).length}`);
  }
  //  12 
  if (Object.keys(SCHOOL_SHEN_ZHU_BY_DIZHI).length !== 12) {
    errors.push(`SHEN_ZHU expected 12 entries, got ${Object.keys(SCHOOL_SHEN_ZHU_BY_DIZHI).length}`);
  }
  // 4  × 15 （[0]+14 ）× 13 （[0]+12 ）
  for (const [name, tbl] of Object.entries({
    QS: SCHOOL_BRIGHTNESS_QS,
    XD1: SCHOOL_BRIGHTNESS_XD1,
    ZZ: SCHOOL_BRIGHTNESS_ZZ,
    XD2: SCHOOL_BRIGHTNESS_XD2,
  })) {
    if (tbl.length !== 15) errors.push(`亮度表 ${name}: 期望 15 行（含占位），实际 ${tbl.length}`);
    if (tbl[1].length !== 13) errors.push(`亮度表 ${name}: 期望每行 13 列，实际 ${tbl[1].length}`);
  }
  //  11 （[0]+10 ）× 5 
  if (SCHOOL_SIHUA_DEFAULT.length !== 11) errors.push(`四化表: 期望 11 行，实际 ${SCHOOL_SIHUA_DEFAULT.length}`);

  return { ok: errors.length === 0, errors };
}
