export interface BirthInfo {
  year: number;      // Năm dương lịch (đã hiệu chỉnh đổi ngày theo Tý muộn)
  month: number;     // Gregorian month (1-12)
  day: number;       // Gregorian day
  hour: number;      // Chỉ số địa chi giờ (0=Tý, 1=Sửu, ... 11=Hợi)
  gender: 'male' | 'female';
  name?: string;
  province?: string;   // Tỉnh sinh
  city?: string;       // Thành phố sinh
  /**
   * 。`generateChart` （`hour` ，）；
   * ， `chart-entry.ts`  `generateTrueSolarChart` /
   * `resolveTrueSolarBirthInfo`， app  `formToBirthInfo` 。
   */
  longitude?: number;
  /**
   * （），。
   * ： 5/9 23:55 → year/month/day  5/10（），
   *      { year:Y, month:5, day:9, clockHour:23, clockMinute:55 }，
   *      chart ""。
   */
  origInput?: {
    year: number;
    month: number;
    day: number;
    clockHour: number;
    clockMinute: number;
  };
}

export interface LunarInfo {
  lunarYear: number;
  lunarMonth: number;    // positive = normal, negative = leap month
  lunarDay: number;
  yearStem: number;      // 0-9 ()
  yearBranch: number;    // 0-11 ()
  isLeapMonth: boolean;
  /** Tứ trụ theo tiết khí (năm/tháng/ngày/giờ) */
  fourPillars?: [string, string, string, string];
  /** Tứ trụ theo âm lịch (đổi năm đầu tháng 1 âm, cùng lịch pháp Tử Vi) */
  fourPillarsLunar?: [string, string, string, string];
}

export type SiHua = 'Lộc' | 'Quyền' | 'Khoa' | 'Kỵ';

/** Độ sáng sao 8 mức (chuẩn Tử Vi); "Địa" là mức thêm của XD1 */
export type StarBrightness = 'Miếu' | 'Vượng' | 'Đắc' | 'Lợi' | 'Bình' | 'Bất' | 'Hãm' | 'Hãm nặng' | 'Địa';

export interface Star {
  name: string;
  type: 'major' | 'minor' | 'lucky' | 'sha';
  siHua?: SiHua;
  /** Độ sáng thô (tương thích ngược, dùng cho thuật toán) */
  brightness?: 'bright' | 'normal' | 'dim';
  /** Độ sáng gốc 7 mức - dùng cho hiển thị */
  brightnessRaw?: StarBrightness;
}

export interface SelfSihuaMark {
  siHua: SiHua;       // ///
  starName: string;   // 
}

export interface Palace {
  branch: number;      // 0-11 ()
  stem: number;        // 0-9 ()
  name: string;        // 
  stars: Star[];
  daXianAge?: [number, number];   // 
  isCurrentDaXian?: boolean;
  isMingGong?: boolean;
  isShenGong?: boolean;
  /** Tự hóa cung can (hệ Nghê Hải Hạ) */
  selfSihua?: SelfSihuaMark[];
  /** Chỉ số địa chi đối cung (luôn = (branch + 6) % 12) */
  oppositeBranch?: number;
  /** Có phải cung vô chính diệu */
  isEmpty?: boolean;
  /** Nếu vô chính diệu, mượn từ chỉ số địa chi đối cung */
  borrowedFromBranch?: number;
  /** Nếu vô chính diệu, tên cung mượn */
  borrowedFromName?: string;
  /** Nếu vô chính diệu, danh sách chủ tinh mượn từ đối cung */
  borrowedStars?: string[];
}

export interface DaXianSiHua {
  stemIndex: number;
  stemName: string;
  lu: string;    // 
  quan: string;  // 
  ke: string;    // 
  ji: string;    // 
}

export interface DaXian {
  startAge: number;
  endAge: number;
  palaceBranch: number;
  palaceName: string;
  stemIndex?: number;    // （）
  stemName?: string;
  siHua?: DaXianSiHua;   // Tứ hóa đại hạn (theo cung can)
}

export interface ZiweiChart {
  birthInfo: BirthInfo;
  lunarInfo: LunarInfo;
  mingGongBranch: number;    // 
  shenGongBranch: number;    // 
  wuxingJu: number;          //  (2,3,4,5,6)
  wuxingJuName: string;      // e.g. ''
  ziweiPos: number;          // 
  palaces: Palace[];         // 12，0-11
  daXians: DaXian[];
  currentAge: number;
  currentDaXianIndex: number;
  /** Dấu hiệu cache phân tích được gán bởi /api/generate. */
  analysisCacheProfile?: string;
  /** Mệnh Chủ */
  mingZhu?: string;
  /** Thân Chủ */
  shenZhu?: string;
  /** Âm dương giới tính */
  yinYangGender?: string;
}
