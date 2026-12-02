export interface LocationOption {
  id: string;
  name: string;
  longitude: number;
  utcOffsetMinutes: number;
  timezone: string;
  aliases?: string[];
}

export interface LocationGroup {
  id: string;
  name: string;
  locations: LocationOption[];
}

// Việt Nam: 63 tỉnh/thành (trước sáp nhập), UTC+7.
export const VN_LOCATION_GROUPS: LocationGroup[] = [
  { id: 'hn', name: 'Hà Nội', locations: [{ id: 'hn', name: 'Hà Nội', longitude: 105.8342, utcOffsetMinutes: 420, timezone: 'Asia/Ho_Chi_Minh' }] },
  { id: 'hcm', name: 'TP. Hồ Chí Minh', locations: [{ id: 'hcm', name: 'TP. Hồ Chí Minh', longitude: 106.6602, utcOffsetMinutes: 420, timezone: 'Asia/Ho_Chi_Minh', aliases: ['Sài Gòn', 'Ho Chi Minh City'] }] },
  { id: 'dn', name: 'Đà Nẵng', locations: [{ id: 'dn', name: 'Đà Nẵng', longitude: 108.2022, utcOffsetMinutes: 420, timezone: 'Asia/Ho_Chi_Minh' }] },
  { id: 'hp', name: 'Hải Phòng', locations: [{ id: 'hp', name: 'Hải Phòng', longitude: 106.6881, utcOffsetMinutes: 420, timezone: 'Asia/Ho_Chi_Minh' }] },
  { id: 'ct', name: 'Cần Thơ', locations: [{ id: 'ct', name: 'Cần Thơ', longitude: 105.7469, utcOffsetMinutes: 420, timezone: 'Asia/Ho_Chi_Minh' }] },
  { id: 'ag', name: 'An Giang', locations: [{ id: 'ag', name: 'Long Xuyên', longitude: 105.435, utcOffsetMinutes: 420, timezone: 'Asia/Ho_Chi_Minh' }] },
  { id: 'brvt', name: 'Bà Rịa - Vũng Tàu', locations: [{ id: 'brvt', name: 'Vũng Tàu', longitude: 107.0843, utcOffsetMinutes: 420, timezone: 'Asia/Ho_Chi_Minh' }] },
  { id: 'bg', name: 'Bắc Giang', locations: [{ id: 'bg', name: 'Bắc Giang', longitude: 106.1946, utcOffsetMinutes: 420, timezone: 'Asia/Ho_Chi_Minh' }] },
  { id: 'bk', name: 'Bắc Kạn', locations: [{ id: 'bk', name: 'Bắc Kạn', longitude: 105.8348, utcOffsetMinutes: 420, timezone: 'Asia/Ho_Chi_Minh' }] },
  { id: 'bl', name: 'Bạc Liêu', locations: [{ id: 'bl', name: 'Bạc Liêu', longitude: 105.727, utcOffsetMinutes: 420, timezone: 'Asia/Ho_Chi_Minh' }] },
  { id: 'bn', name: 'Bắc Ninh', locations: [{ id: 'bn', name: 'Bắc Ninh', longitude: 106.0763, utcOffsetMinutes: 420, timezone: 'Asia/Ho_Chi_Minh' }] },
  { id: 'btr', name: 'Bến Tre', locations: [{ id: 'btr', name: 'Bến Tre', longitude: 106.3759, utcOffsetMinutes: 420, timezone: 'Asia/Ho_Chi_Minh' }] },
  { id: 'bd', name: 'Bình Định', locations: [{ id: 'bd', name: 'Quy Nhơn', longitude: 109.2193, utcOffsetMinutes: 420, timezone: 'Asia/Ho_Chi_Minh' }] },
  { id: 'bdi', name: 'Bình Dương', locations: [{ id: 'bdi', name: 'Thủ Dầu Một', longitude: 106.6519, utcOffsetMinutes: 420, timezone: 'Asia/Ho_Chi_Minh' }] },
  { id: 'bp', name: 'Bình Phước', locations: [{ id: 'bp', name: 'Đồng Xoài', longitude: 106.8863, utcOffsetMinutes: 420, timezone: 'Asia/Ho_Chi_Minh' }] },
  { id: 'bth', name: 'Bình Thuận', locations: [{ id: 'bth', name: 'Phan Thiết', longitude: 108.1021, utcOffsetMinutes: 420, timezone: 'Asia/Ho_Chi_Minh' }] },
  { id: 'cm', name: 'Cà Mau', locations: [{ id: 'cm', name: 'Cà Mau', longitude: 105.1259, utcOffsetMinutes: 420, timezone: 'Asia/Ho_Chi_Minh' }] },
  { id: 'cb', name: 'Cao Bằng', locations: [{ id: 'cb', name: 'Cao Bằng', longitude: 106.257, utcOffsetMinutes: 420, timezone: 'Asia/Ho_Chi_Minh' }] },
  { id: 'dl', name: 'Đắk Lắk', locations: [{ id: 'dl', name: 'Buôn Ma Thuột', longitude: 108.0502, utcOffsetMinutes: 420, timezone: 'Asia/Ho_Chi_Minh' }] },
  { id: 'dno', name: 'Đắk Nông', locations: [{ id: 'dno', name: 'Gia Nghĩa', longitude: 107.6907, utcOffsetMinutes: 420, timezone: 'Asia/Ho_Chi_Minh' }] },
  { id: 'db', name: 'Điện Biên', locations: [{ id: 'db', name: 'Điện Biên Phủ', longitude: 103.0168, utcOffsetMinutes: 420, timezone: 'Asia/Ho_Chi_Minh' }] },
  { id: 'dna', name: 'Đồng Nai', locations: [{ id: 'dna', name: 'Biên Hòa', longitude: 106.8243, utcOffsetMinutes: 420, timezone: 'Asia/Ho_Chi_Minh' }] },
  { id: 'dt', name: 'Đồng Tháp', locations: [{ id: 'dt', name: 'Cao Lãnh', longitude: 105.6308, utcOffsetMinutes: 420, timezone: 'Asia/Ho_Chi_Minh' }] },
  { id: 'gl', name: 'Gia Lai', locations: [{ id: 'gl', name: 'Pleiku', longitude: 108.0005, utcOffsetMinutes: 420, timezone: 'Asia/Ho_Chi_Minh' }] },
  { id: 'hg', name: 'Hà Giang', locations: [{ id: 'hg', name: 'Hà Giang', longitude: 104.9784, utcOffsetMinutes: 420, timezone: 'Asia/Ho_Chi_Minh' }] },
  { id: 'hna', name: 'Hà Nam', locations: [{ id: 'hna', name: 'Phủ Lý', longitude: 105.9229, utcOffsetMinutes: 420, timezone: 'Asia/Ho_Chi_Minh' }] },
  { id: 'ht', name: 'Hà Tĩnh', locations: [{ id: 'ht', name: 'Hà Tĩnh', longitude: 105.9057, utcOffsetMinutes: 420, timezone: 'Asia/Ho_Chi_Minh' }] },
  { id: 'hd', name: 'Hải Dương', locations: [{ id: 'hd', name: 'Hải Dương', longitude: 106.3202, utcOffsetMinutes: 420, timezone: 'Asia/Ho_Chi_Minh' }] },
  { id: 'hgi', name: 'Hậu Giang', locations: [{ id: 'hgi', name: 'Vị Thanh', longitude: 105.4701, utcOffsetMinutes: 420, timezone: 'Asia/Ho_Chi_Minh' }] },
  { id: 'hb', name: 'Hòa Bình', locations: [{ id: 'hb', name: 'Hòa Bình', longitude: 105.338, utcOffsetMinutes: 420, timezone: 'Asia/Ho_Chi_Minh' }] },
  { id: 'hy', name: 'Hưng Yên', locations: [{ id: 'hy', name: 'Hưng Yên', longitude: 106.0511, utcOffsetMinutes: 420, timezone: 'Asia/Ho_Chi_Minh' }] },
  { id: 'kh', name: 'Khánh Hòa', locations: [{ id: 'kh', name: 'Nha Trang', longitude: 109.1967, utcOffsetMinutes: 420, timezone: 'Asia/Ho_Chi_Minh' }] },
  { id: 'kg', name: 'Kiên Giang', locations: [{ id: 'kg', name: 'Rạch Giá', longitude: 105.083, utcOffsetMinutes: 420, timezone: 'Asia/Ho_Chi_Minh' }] },
  { id: 'kt', name: 'Kon Tum', locations: [{ id: 'kt', name: 'Kon Tum', longitude: 108.0076, utcOffsetMinutes: 420, timezone: 'Asia/Ho_Chi_Minh' }] },
  { id: 'lc', name: 'Lai Châu', locations: [{ id: 'lc', name: 'Lai Châu', longitude: 103.1561, utcOffsetMinutes: 420, timezone: 'Asia/Ho_Chi_Minh' }] },
  { id: 'ld', name: 'Lâm Đồng', locations: [{ id: 'ld', name: 'Đà Lạt', longitude: 108.4583, utcOffsetMinutes: 420, timezone: 'Asia/Ho_Chi_Minh' }] },
  { id: 'ls', name: 'Lạng Sơn', locations: [{ id: 'ls', name: 'Lạng Sơn', longitude: 106.7615, utcOffsetMinutes: 420, timezone: 'Asia/Ho_Chi_Minh' }] },
  { id: 'lca', name: 'Lào Cai', locations: [{ id: 'lca', name: 'Lào Cai', longitude: 103.965, utcOffsetMinutes: 420, timezone: 'Asia/Ho_Chi_Minh' }] },
  { id: 'la', name: 'Long An', locations: [{ id: 'la', name: 'Tân An', longitude: 106.413, utcOffsetMinutes: 420, timezone: 'Asia/Ho_Chi_Minh' }] },
  { id: 'nd', name: 'Nam Định', locations: [{ id: 'nd', name: 'Nam Định', longitude: 106.1621, utcOffsetMinutes: 420, timezone: 'Asia/Ho_Chi_Minh' }] },
  { id: 'na', name: 'Nghệ An', locations: [{ id: 'na', name: 'Vinh', longitude: 105.6813, utcOffsetMinutes: 420, timezone: 'Asia/Ho_Chi_Minh' }] },
  { id: 'nb', name: 'Ninh Bình', locations: [{ id: 'nb', name: 'Ninh Bình', longitude: 105.9745, utcOffsetMinutes: 420, timezone: 'Asia/Ho_Chi_Minh' }] },
  { id: 'nt', name: 'Ninh Thuận', locations: [{ id: 'nt', name: 'Phan Rang - Tháp Chàm', longitude: 108.989, utcOffsetMinutes: 420, timezone: 'Asia/Ho_Chi_Minh' }] },
  { id: 'pt', name: 'Phú Thọ', locations: [{ id: 'pt', name: 'Việt Trì', longitude: 105.4018, utcOffsetMinutes: 420, timezone: 'Asia/Ho_Chi_Minh' }] },
  { id: 'py', name: 'Phú Yên', locations: [{ id: 'py', name: 'Tuy Hòa', longitude: 109.2977, utcOffsetMinutes: 420, timezone: 'Asia/Ho_Chi_Minh' }] },
  { id: 'qb', name: 'Quảng Bình', locations: [{ id: 'qb', name: 'Đồng Hới', longitude: 106.6223, utcOffsetMinutes: 420, timezone: 'Asia/Ho_Chi_Minh' }] },
  { id: 'qn', name: 'Quảng Nam', locations: [{ id: 'qn', name: 'Tam Kỳ', longitude: 108.474, utcOffsetMinutes: 420, timezone: 'Asia/Ho_Chi_Minh' }] },
  { id: 'qng', name: 'Quảng Ngãi', locations: [{ id: 'qng', name: 'Quảng Ngãi', longitude: 108.8044, utcOffsetMinutes: 420, timezone: 'Asia/Ho_Chi_Minh' }] },
  { id: 'qni', name: 'Quảng Ninh', locations: [{ id: 'qni', name: 'Hạ Long', longitude: 107.083, utcOffsetMinutes: 420, timezone: 'Asia/Ho_Chi_Minh' }] },
  { id: 'qt', name: 'Quảng Trị', locations: [{ id: 'qt', name: 'Đông Hà', longitude: 107.1003, utcOffsetMinutes: 420, timezone: 'Asia/Ho_Chi_Minh' }] },
  { id: 'st', name: 'Sóc Trăng', locations: [{ id: 'st', name: 'Sóc Trăng', longitude: 105.9739, utcOffsetMinutes: 420, timezone: 'Asia/Ho_Chi_Minh' }] },
  { id: 'sl', name: 'Sơn La', locations: [{ id: 'sl', name: 'Sơn La', longitude: 103.9188, utcOffsetMinutes: 420, timezone: 'Asia/Ho_Chi_Minh' }] },
  { id: 'tn', name: 'Tây Ninh', locations: [{ id: 'tn', name: 'Tây Ninh', longitude: 106.098, utcOffsetMinutes: 420, timezone: 'Asia/Ho_Chi_Minh' }] },
  { id: 'tb', name: 'Thái Bình', locations: [{ id: 'tb', name: 'Thái Bình', longitude: 106.3366, utcOffsetMinutes: 420, timezone: 'Asia/Ho_Chi_Minh' }] },
  { id: 'tng', name: 'Thái Nguyên', locations: [{ id: 'tng', name: 'Thái Nguyên', longitude: 105.8482, utcOffsetMinutes: 420, timezone: 'Asia/Ho_Chi_Minh' }] },
  { id: 'th', name: 'Thanh Hóa', locations: [{ id: 'th', name: 'Thanh Hóa', longitude: 105.7765, utcOffsetMinutes: 420, timezone: 'Asia/Ho_Chi_Minh' }] },
  { id: 'tth', name: 'Thừa Thiên Huế', locations: [{ id: 'tth', name: 'Huế', longitude: 107.5909, utcOffsetMinutes: 420, timezone: 'Asia/Ho_Chi_Minh' }] },
  { id: 'tg', name: 'Tiền Giang', locations: [{ id: 'tg', name: 'Mỹ Tho', longitude: 106.36, utcOffsetMinutes: 420, timezone: 'Asia/Ho_Chi_Minh' }] },
  { id: 'tv', name: 'Trà Vinh', locations: [{ id: 'tv', name: 'Trà Vinh', longitude: 106.3455, utcOffsetMinutes: 420, timezone: 'Asia/Ho_Chi_Minh' }] },
  { id: 'tq', name: 'Tuyên Quang', locations: [{ id: 'tq', name: 'Tuyên Quang', longitude: 105.214, utcOffsetMinutes: 420, timezone: 'Asia/Ho_Chi_Minh' }] },
  { id: 'vl', name: 'Vĩnh Long', locations: [{ id: 'vl', name: 'Vĩnh Long', longitude: 105.9722, utcOffsetMinutes: 420, timezone: 'Asia/Ho_Chi_Minh' }] },
  { id: 'vp', name: 'Vĩnh Phúc', locations: [{ id: 'vp', name: 'Vĩnh Yên', longitude: 105.6049, utcOffsetMinutes: 420, timezone: 'Asia/Ho_Chi_Minh' }] },
  { id: 'yb', name: 'Yên Bái', locations: [{ id: 'yb', name: 'Yên Bái', longitude: 104.8702, utcOffsetMinutes: 420, timezone: 'Asia/Ho_Chi_Minh' }] },
];
