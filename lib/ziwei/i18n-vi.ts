/** Bản đồ thuật ngữ Hán-Việt cho hiển thị. Engine có thể dùng key nội bộ, UI dùng bản đồ này. */
export const STEM_VI = ['Giáp','Ất','Bính','Đinh','Mậu','Kỷ','Canh','Tân','Nhâm','Quý'] as const;
export const BRANCH_VI = ['Tý','Sửu','Dần','Mão','Thìn','Tỵ','Ngọ','Mùi','Thân','Dậu','Tuất','Hợi'] as const;

export const PALACE_VI: Record<string, string> = {
  'Mệnh Cung':'Mệnh Cung','Huynh Đệ Cung':'Huynh Đệ Cung','Phu Thê Cung':'Phu Thê Cung','Tử Nữ Cung':'Tử Nữ Cung',
  'Tài Bạch Cung':'Tài Bạch Cung','Tật Ách Cung':'Tật Ách Cung','Thiên Di Cung':'Thiên Di Cung','Nô Bộc Cung':'Nô Bộc Cung',
  'Quan Lộc Cung':'Quan Lộc Cung','Điền Trạch Cung':'Điền Trạch Cung','Phúc Đức Cung':'Phúc Đức Cung','Phụ Mẫu Cung':'Phụ Mẫu Cung',
};

export const STAR_VI: Record<string, string> = {
  'Tử Vi':'Tử Vi', 'Thiên Cơ':'Thiên Cơ', 'Thái Dương':'Thái Dương', 'Vũ Khúc':'Vũ Khúc', 'Thiên Đồng':'Thiên Đồng', 'Liêm Trinh':'Liêm Trinh',
  'Thiên Phủ':'Thiên Phủ', 'Thái Âm':'Thái Âm', 'Tham Lang':'Tham Lang', 'Cự Môn':'Cự Môn', 'Thiên Tướng':'Thiên Tướng', 'Thiên Lương':'Thiên Lương',
  'Thất Sát':'Thất Sát', 'Phá Quân':'Phá Quân', 'Tả Phụ':'Tả Phụ', 'Hữu Bật':'Hữu Bật', 'Văn Xương':'Văn Xương', 'Văn Khúc':'Văn Khúc',
  'Thiên Khôi':'Thiên Khôi', 'Thiên Việt':'Thiên Việt', 'Lộc Tồn':'Lộc Tồn', 'Kình Dương':'Kình Dương', 'Đà La':'Đà La', 'Hỏa Tinh':'Hỏa Tinh',
  'Linh Tinh':'Linh Tinh', 'Địa Không':'Địa Không', 'Địa Kiếp':'Địa Kiếp', 'Thiên Mã':'Thiên Mã', 'Hóa Lộc':'Hóa Lộc', 'Hóa Quyền':'Hóa Quyền',
  'Hóa Khoa':'Hóa Khoa', 'Hóa Kỵ':'Hóa Kỵ', 'Hồng Loan':'Hồng Loan', 'Thiên Hỷ':'Thiên Hỷ', 'Thiên Hình':'Thiên Hình', 'Thiên Diêu':'Thiên Diêu',
  'Cô Thần':'Cô Thần', 'Quả Tú':'Quả Tú', 'Long Trì':'Long Trì', 'Phượng Các':'Phượng Các', 'Thiên Đức':'Thiên Đức', 'Nguyệt Đức':'Nguyệt Đức',
  'Tiệt Không':'Tiệt Không', 'Tuần Không':'Tuần Không', 'Thiên Không':'Thiên Không', 'Thiên Khốc':'Thiên Khốc', 'Thiên Hư':'Thiên Hư', 'Phá Toái':'Phá Toái',
  'Đài Phụ':'Đài Phụ', 'Phong Cáo':'Phong Cáo', 'Thiên Phúc':'Thiên Phúc', 'Thiên Quan':'Thiên Quan', 'Thiên Thọ':'Thiên Thọ', 'Tam Đài':'Tam Đài',
  'Bát Tọa':'Bát Tọa', 'Ân Quang':'Ân Quang', 'Thiên Quý':'Thiên Quý', 'Thiên Tài':'Thiên Tài', 'Giải Thần':'Giải Thần', 'Thiên Vu':'Thiên Vu',
  'Thiên Nguyệt':'Thiên Nguyệt', 'Âm Sát':'Âm Sát', 'Phi Liêm':'Phi Liêm', 'Hoa Cái':'Hoa Cái', 'Hàm Trì':'Hàm Trì', 'Đại Hao':'Đại Hao',
  'Thiên Thương':'Thiên Thương', 'Thiên Sứ':'Thiên Sứ', 'Bác Sĩ':'Bác Sĩ', 'Lực Sĩ':'Lực Sĩ', 'Thanh Long':'Thanh Long', 'Tiểu Hao':'Tiểu Hao',
  'Tướng Quân':'Tướng Quân', 'Tấu Thư':'Tấu Thư', 'Hỷ Thần':'Hỷ Thần', 'Bệnh Phù':'Bệnh Phù', 'Phục Binh':'Phục Binh', 'Quan Phủ':'Quan Phủ',
  'Long Đức':'Long Đức', 'Thiên Trù':'Thiên Trù', 'Tiệt Lộ':'Tiệt Lộ','Không Vong':'Không Vong','Tuần Trung':'Tuần Trung',
};

export const SIHUA_VI: Record<string,string> = { 'Lộc':'Lộc','Quyền':'Quyền','Khoa':'Khoa','Kỵ':'Kỵ' };

export function viPalace(name: string): string { return PALACE_VI[name] || name; }
export function viStar(name: string): string { return STAR_VI[name] || name; }
export function viStem(i: number): string { return STEM_VI[i] || String(i); }
export function viBranch(i: number): string { return BRANCH_VI[i] || String(i); }
export function viSihua(s: string): string { return SIHUA_VI[s] || s; }