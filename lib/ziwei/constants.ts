// Thiên Can
export const STEMS = ['Giáp','Ất','Bính','Đinh','Mậu','Kỷ','Canh','Tân','Nhâm','Quý'];

// Địa Chi
export const BRANCHES = ['Tý','Sửu','Dần','Mão','Thìn','Tỵ','Ngọ','Mùi','Thân','Dậu','Tuất','Hợi'];

// Giờ giấc
export const SHICHEN = [
  { branch: 0, name: 'Giờ Tý', range: '23:00-01:00' },
  { branch: 1, name: 'Giờ Sửu', range: '01:00-03:00' },
  { branch: 2, name: 'Giờ Dần', range: '03:00-05:00' },
  { branch: 3, name: 'Giờ Mão', range: '05:00-07:00' },
  { branch: 4, name: 'Giờ Thìn', range: '07:00-09:00' },
  { branch: 5, name: 'Giờ Tỵ', range: '09:00-11:00' },
  { branch: 6, name: 'Giờ Ngọ', range: '11:00-13:00' },
  { branch: 7, name: 'Giờ Mùi', range: '13:00-15:00' },
  { branch: 8, name: 'Giờ Thân', range: '15:00-17:00' },
  { branch: 9, name: 'Giờ Dậu', range: '17:00-19:00' },
  { branch: 10, name: 'Giờ Tuất', range: '19:00-21:00' },
  { branch: 11, name: 'Giờ Hợi', range: '21:00-23:00' },
];

// Thứ tự cung vị; Mệnh Cung là 1 (nghịch thời kim đồng hồ)
export const PALACE_NAMES_ORDER = [
  'Mệnh Cung', 'Huynh Đệ Cung', 'Phu Thê Cung', 'Tử Nữ Cung', 'Tài Bạch Cung', 'Tật Ách Cung',
  'Thiên Di Cung', 'Nô Bộc Cung', 'Quan Lộc Cung', 'Điền Trạch Cung', 'Phúc Đức Cung', 'Phụ Mẫu Cung'
];

// Nạp Âm Ngũ Hành (30 loại)
export const NAYIN_ELEMENTS = [
  'Kim','Hỏa','Mộc','Thổ','Kim','Hỏa','Thủy','Thổ','Kim','Mộc',
  'Thủy','Thổ','Hỏa','Mộc','Thủy','Kim','Hỏa','Mộc','Thổ','Kim',
  'Hỏa','Thủy','Thổ','Kim','Mộc','Thủy','Thổ','Hỏa','Mộc','Thủy'
];

// Ngũ Hành → Cục số
export const ELEMENT_TO_JU: Record<string, number> = {
  'Thủy': 2, 'Mộc': 3, 'Kim': 4, 'Thổ': 5, 'Hỏa': 6
};

// Tên Cục
export const JU_NAMES: Record<number, string> = {
  2: 'Thủy Nhị Cục', 3: 'Mộc Tam Cục', 4: 'Kim Tứ Cục', 5: 'Thổ Ngũ Cục', 6: 'Hỏa Lục Cục'
};

// Bảng Tứ Hóa (Can → [Lộc, Quyền, Khoa, Kỵ])
export const SI_HUA_TABLE: Record<number, [string, string, string, string]> = {
  0: ['Liêm Trinh', 'Phá Quân', 'Vũ Khúc', 'Thái Dương'],   // Giáp
  1: ['Thiên Cơ', 'Thiên Lương', 'Tử Vi', 'Thái Âm'],   // Ất
  2: ['Thiên Đồng', 'Thiên Cơ', 'Văn Xương', 'Liêm Trinh'],   // Bính
  3: ['Thái Âm', 'Thiên Đồng', 'Thiên Cơ', 'Cự Môn'],   // Đinh
  4: ['Tham Lang', 'Thái Âm', 'Hữu Bật', 'Thiên Cơ'],   // Mậu
  5: ['Vũ Khúc', 'Tham Lang', 'Thiên Lương', 'Văn Khúc'],   // Kỷ
  6: ['Thái Dương', 'Vũ Khúc', 'Thái Âm', 'Thiên Đồng'],   // Canh
  7: ['Cự Môn', 'Thái Dương', 'Văn Khúc', 'Văn Xương'],   // Tân
  8: ['Thiên Lương', 'Tử Vi', 'Tả Phụ', 'Vũ Khúc'],   // Nhâm
  9: ['Phá Quân', 'Cự Môn', 'Thái Âm', 'Tham Lang'],   // Quý
};

// Bảng Khôi Việt (Can → [Khôi, Việt])
export const TIANKUI_TABLE: Record<number, [number, number]> = {
  0: [1, 7],   // Giáp: Sửu Mùi
  1: [0, 8],   // Ất: Tý Thân
  2: [11, 9],  // Bính: Hợi Dậu
  3: [11, 9],  // Đinh: Hợi Dậu
  4: [1, 7],   // Mậu: Sửu Mùi
  5: [0, 8],   // Kỷ: Tý Thân
  6: [1, 7],   // Canh: Sửu Mùi
  7: [6, 2],   // Tân: Ngọ Dần
  8: [3, 5],   // Nhâm: Mão Tỵ
  9: [3, 5],   // Quý: Mão Tỵ
};

// Bảng Lộc Tồn (Can → Chi)
export const LUCUN_TABLE: Record<number, number> = {
  0: 2,   // Giáp: Dần
  1: 3,   // Ất: Mão
  2: 5,   // Bính: Tỵ
  3: 6,   // Đinh: Ngọ
  4: 5,   // Mậu: Tỵ
  5: 6,   // Kỷ: Ngọ
  6: 8,   // Canh: Thân
  7: 9,   // Tân: Dậu
  8: 11,  // Nhâm: Hợi
  9: 0,   // Quý: Tý
};

// Bảng Thiên Mã (Chi năm → Chi)
// Thân Tý Thìn tại Dần, Dần Ngọ Tuất tại Thân, Tỵ Dậu Sửu tại Hợi, Hợi Mão Mùi tại Tỵ
export const TIANMA_TABLE: Record<number, number> = {
  2: 8,   // Dần → Thân
  6: 8,   // Ngọ → Thân
  10: 8,  // Tuất → Thân
  8: 2,   // Thân → Dần
  0: 2,   // Tý → Dần
  4: 2,   // Thìn → Dần
  5: 11,  // Tỵ → Hợi
  9: 11,  // Dậu → Hợi
  1: 11,  // Sửu → Hợi
  11: 5,  // Hợi → Tỵ
  3: 5,   // Mão → Tỵ
  7: 5,   // Mùi → Tỵ
};

// ★ Độ sáng của sao (Miếu Vượng Đắc Hãm) algorithm.ts → astro.config({ brightness })
// Ghi chú: 9 sao chính + 3 sao phụ (Văn Khúc/Văn Xương/Tả Phụ/Hữu Bật), tổng cộng 24 vị trí.
// Các sao khác (Vũ Khúc/Liêm Trinh/Tham Lang/Cự Môn/Phá Quân/Văn Xương, v.v.) sử dụng logic của iztro, tạm thời để trống.
// STAR_BRIGHTNESS (Độ sáng), cập nhật ngày 08-05-2026.

// Mô tả các sao (Chính tinh)
export const STAR_DESCRIPTIONS: Record<string, { keywords: string; nature: string; element: string }> = {
  'Tử Vi': { keywords: 'Đế vương·Tôn quý·Độc lập', nature: 'Trung tính thiên Cát', element: 'Thổ' },
  'Thiên Cơ': { keywords: 'Trí tuệ·Cơ biến·Mưu lược', nature: 'Cát tinh', element: 'Mộc' },
  'Thái Dương': { keywords: 'Dương cương·Quan quý·Khảng khái', nature: 'Cát tinh', element: 'Hỏa' },
  'Vũ Khúc': { keywords: 'Tài phú·Cương nghị·Quả đoán', nature: 'Trung tính', element: 'Kim' },
  'Thiên Đồng': { keywords: 'Ôn hòa·Hưởng phúc·Tùy duyên', nature: 'Cát tinh', element: 'Thủy' },
  'Liêm Trinh': { keywords: 'Tài nghệ·Hình tù·Đào hoa', nature: 'Hung trung đới Cát', element: 'Hỏa' },
  'Thiên Phủ': { keywords: 'Tài khố·Ổn trọng·Bảo thủ', nature: 'Cát tinh', element: 'Thổ' },
  'Thái Âm': { keywords: 'Nhu mỹ·Tài phú·Âm nhu', nature: 'Cát tinh', element: 'Thủy' },
  'Tham Lang': { keywords: 'Dục vọng·Đào hoa·Đa tài', nature: 'Trung tính', element: 'Mộc' },
  'Cự Môn': { keywords: 'Khẩu thiệt·Thị phi·Thiện biện', nature: 'Hung trung đới Cát', element: 'Thủy' },
  'Thiên Tướng': { keywords: 'Phụ tá·Hành chính·Ấn thụ', nature: 'Cát tinh', element: 'Thủy' },
  'Thiên Lương': { keywords: 'Ấm hộ·Y dược·Trưởng bối', nature: 'Cát tinh', element: 'Thổ' },
  'Thất Sát': { keywords: 'Tướng tinh·Quả quyết·Cô khắc', nature: 'Hung tinh', element: 'Kim' },
  'Phá Quân': { keywords: 'Khai sáng·Biến động·Phá hoại', nature: 'Hung tinh', element: 'Thủy' },
};