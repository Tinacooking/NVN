/**
 * Danh sách mệnh bàn của những người nổi tiếng (Dữ liệu mẫu)
 */

import 'server-only';

export interface FamousPerson {
  id: string;
  name: string;
  nameEn: string;
  category: 'Thương mại' | 'Văn nghệ' | 'Lịch sử' | 'Thể thao' | 'Khoa học';
  description: string;           // Mô tả ngắn gọn
  descriptionEn: string;
  year: number;
  month: number;
  day: number;
  hour: number;                  // Địa chi giờ sinh 0-11
  gender: 'male' | 'female';
  notable: string;               // Đặc điểm mệnh bàn (Tiếng Việt)
  notableEn: string;
}

export const FAMOUS_PERSONS: FamousPerson[] = [
  // ─── Lĩnh vực Thương mại ─────────────────────────────────────────────
  {
    id: 'ma-yun',
    name: 'Mã Vân',
    nameEn: 'Jack Ma',
    category: 'Thương mại',
    description: 'Người sáng lập Alibaba',
    descriptionEn: 'Founder of Alibaba',
    year: 1964, month: 9, day: 10, hour: 5,  // Giờ Tỵ
    gender: 'male',
    notable: 'Mệnh bàn hiển thị sức mạnh phá cách tái thiết cực mạnh, các sao tại cung Quan Lộc tương ứng cao độ với đế chế kinh doanh internet',
    notableEn: 'The chart shows an exceptional ability to break established patterns and rebuild, while the Career Palace closely parallels the rise of an internet business empire.',
  },
  {
    id: 'li-jiacheng',
    name: 'Lý Gia Thành',
    nameEn: 'Li Ka-shing',
    category: 'Thương mại',
    description: 'Siêu tỷ phú Hồng Kông, người sáng lập tập đoàn Trường Hòa',
    descriptionEn: 'Hong Kong billionaire and founder of the CK Hutchison business empire',
    year: 1928, month: 7, day: 29, hour: 3,  // Giờ Mão
    gender: 'male',
    notable: 'Tứ Hóa tại cung Tài Bạch là trường hợp tuyệt vời để nghiên cứu mệnh bàn của vị tỷ phú giàu nhất phương Đông, Lộc Tồn thủ tài, càng tích càng dày',
    notableEn: 'The Four Transformations in the Wealth Palace make this a compelling case study of extraordinary wealth; Lu Cun preserves assets and supports steady accumulation.',
  },
  {
    id: 'ren-zhengfei',
    name: 'Nhậm Chính Phi',
    nameEn: 'Ren Zhengfei',
    category: 'Thương mại',
    description: 'Người sáng lập Huawei',
    descriptionEn: 'Founder of Huawei',
    year: 1944, month: 10, day: 25, hour: 3, // Giờ Mão
    gender: 'male',
    notable: 'Cách cục Thất Sát nhập Mệnh, một đời đi ngược chiều gió, càng bị chèn ép càng mạnh mẽ, là giáo trình sống về lý luận Thất Sát của Nghê sư',
    notableEn: 'Qi Sha in the Life Palace points to a life strengthened by adversity—the greater the pressure, the stronger the response—making this a vivid case study of traditional Qi Sha theory.',
  },

  // ─── Lĩnh vực Văn nghệ ─────────────────────────────────────────────
  {
    id: 'zhang-ailing',
    name: 'Trương Ái Linh',
    nameEn: 'Eileen Chang',
    category: 'Văn nghệ',
    description: 'Đại thụ văn học hiện đại Trung Quốc',
    descriptionEn: 'A master of modern Chinese literature',
    year: 1920, month: 9, day: 30, hour: 1, // Giờ Sửu
    gender: 'female',
    notable: 'Sự kết hợp các sao cô độc trên mệnh bàn tạo nên sự đối chiếu kỳ diệu với trải nghiệm tình cảm truyền kỳ và thành tựu văn học của bà',
    notableEn: 'The chart’s combination of solitary stars forms a striking parallel with her celebrated romantic history and literary achievements.',
  },
  {
    id: 'jay-chou',
    name: 'Châu Kiệt Luân',
    nameEn: 'Jay Chou',
    category: 'Văn nghệ',
    description: 'Thiên vương nhạc Pop Hoa ngữ',
    descriptionEn: 'Mandopop singer-songwriter and cultural icon',
    year: 1979, month: 1, day: 18, hour: 1,  // Giờ Sửu
    gender: 'male',
    notable: 'Sự kết hợp giữa sao Văn Khúc và Tham Lang, mệnh thiên bẩm tài hoa, mệnh bàn giải thích lý do tại sao anh có thể sải bước qua mọi phong cách âm nhạc',
    notableEn: 'The combination of Wen Qu and Tan Lang suggests natural artistic talent and helps explain his ability to move across musical styles.',
  },
  {
    id: 'wang-fei',
    name: 'Vương Phi',
    nameEn: 'Faye Wong',
    category: 'Văn nghệ',
    description: 'Nữ ca sĩ huyền thoại nhất làng nhạc Hoa ngữ',
    descriptionEn: 'One of the most iconic singers in Chinese pop',
    year: 1969, month: 8, day: 8, hour: 4,   // Giờ Thìn
    gender: 'female',
    notable: 'Các sao tại cung Phu Thê tương ứng cao độ với hai cuộc hôn nhân truyền kỳ, cách cục tình cảm cực kỳ có giá trị nghiên cứu',
    notableEn: 'The stars in the Marriage Palace closely parallel her two high-profile marriages, making the relationship pattern especially valuable for study.',
  },
  {
    id: 'lin-zhiling',
    name: 'Lâm Chí Linh',
    nameEn: 'Lin Chi-ling',
    category: 'Văn nghệ',
    description: 'Siêu mẫu, diễn viên Đài Loan',
    descriptionEn: 'Taiwanese model and actress',
    year: 1974, month: 11, day: 29, hour: 5, // Giờ Tỵ
    gender: 'female',
    notable: 'Điển hình cho vẻ đẹp nữ giới của cách Thái Âm thủ Mệnh, mệnh bàn minh chứng hoàn hảo cho luận điểm của Nghê sư: "Con gái Thái Âm nhập Mệnh là đẹp nhất"',
    notableEn: 'Tai Yin guarding the Life Palace is a classic symbol of feminine grace, closely echoing the traditional view that this placement bestows exceptional beauty.',
  },

  // ─── Lĩnh vực Khoa học kỹ thuật ─────────────────────────────────────────────
  {
    id: 'steve-jobs',
    name: 'Kiều Bố Tư',
    nameEn: 'Steve Jobs',
    category: 'Khoa học',
    description: 'Đồng sáng lập công ty Apple',
    descriptionEn: 'Co-founder of Apple',
    year: 1955, month: 2, day: 24, hour: 6,  // Giờ Ngọ
    gender: 'male',
    notable: 'Cách cục Phá Quân nhập Mệnh, bị cha mẹ ruột bỏ rơi rồi lại sáng lập đế chế Apple, điển hình của mệnh bàn "phá nhi hậu lập"',
    notableEn: 'Po Jun in the Life Palace, adoption at birth, and the creation of the Apple empire make this an archetypal chart of renewal after disruption.',
  },
  {
    id: 'elon-musk',
    name: 'Mã Tư Khắc',
    nameEn: 'Elon Musk',
    category: 'Khoa học',
    description: 'Người sáng lập Tesla, SpaceX',
    descriptionEn: 'Founder of SpaceX and CEO of Tesla',
    year: 1971, month: 6, day: 28, hour: 4,  // Giờ Thìn (7:30 sáng)
    gender: 'male',
    notable: 'Thể hiện cực hạn của cách cục Sát Phá Tham, sao Dịch Mã trong mệnh bàn vượng thịnh, một đời thay đổi ranh giới tương lai của nhân loại',
    notableEn: 'An intense expression of the Sha Po Lang pattern, with a powerful Travel Horse star and a life devoted to pushing the boundaries of humanity’s future.',
  },

  // ─── Lĩnh vực Thể thao ─────────────────────────────────────────────
  {
    id: 'yao-ming',
    name: 'Diêu Minh',
    nameEn: 'Yao Ming',
    category: 'Thể thao',
    description: 'Trung phong huyền thoại NBA, đại sứ bóng rổ Trung Quốc',
    descriptionEn: 'Legendary NBA center and ambassador for Chinese basketball',
    year: 1980, month: 9, day: 12, hour: 5,  // Giờ Tỵ
    gender: 'male',
    notable: 'Thiên Lương thủ Mệnh, cao lớn uy nghiêm, tinh tượng cung Quan Lộc khớp cao độ với thành tựu nghề nghiệp',
    notableEn: 'Tian Liang guarding the Life Palace suggests stature and dignity, while the Career Palace closely aligns with his professional achievements.',
  },
  {
    id: 'li-na',
    name: 'Lý Na',
    nameEn: 'Li Na',
    category: 'Thể thao',
    description: 'Tay vợt Trung Quốc đoạt giải Grand Slam',
    descriptionEn: 'Chinese Grand Slam tennis champion',
    year: 1982, month: 2, day: 26, hour: 2,  // Giờ Dần
    gender: 'female',
    notable: 'Thất Sát hóa khí, mệnh định sẵn phải cạnh tranh với người, Đại hạn Lưu niên tương ứng chính xác với thời điểm đăng quang tại giải Pháp mở rộng',
    notableEn: 'Qi Sha channels a powerful competitive drive, while the major periods and annual cycles closely align with the timing of her French Open victory.',
  },
];

/** Lấy danh sách người nổi tiếng theo danh mục */
export function getFamousByCategory(category: FamousPerson['category']): FamousPerson[] {
  return FAMOUS_PERSONS.filter(p => p.category === category);
}

/** Danh sách các danh mục người nổi tiếng */
export const FAMOUS_CATEGORIES: FamousPerson['category'][] = [
  'Thương mại', 'Văn nghệ', 'Khoa học', 'Thể thao',
];