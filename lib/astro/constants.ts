export const ASTRO_PLANETS_EN = ['Sun','Moon','Mercury','Venus','Mars','Jupiter','Saturn','Uranus','Neptune','Pluto','North Node','Chiron'] as const;

export const SIGN_VI: Record<string, string> = {
  Aries: 'Bạch Dương', Taurus: 'Kim Ngưu', Gemini: 'Song Tử', Cancer: 'Cự Giải',
  Leo: 'Sư Tử', Virgo: 'Xử Nữ', Libra: 'Thiên Bình', Scorpio: 'Bọ Cạp',
  Sagittarius: 'Nhân Mã', Capricorn: 'Ma Kết', Aquarius: 'Bảo Bình', Pisces: 'Song Ngư',
  Ari: 'Bạch Dương', Tau: 'Kim Ngưu', Gem: 'Song Tử', Can: 'Cự Giải',
  Vir: 'Xử Nữ', Lib: 'Thiên Bình', Sco: 'Bọ Cạp', Sag: 'Nhân Mã', Cap: 'Ma Kết', Aqu: 'Bảo Bình', Pis: 'Song Ngư',
};

export const ASPECT_VI: Record<string, string> = {
  Conjunction: 'Trùng tụ', Opposition: 'Đối đỉnh', Square: 'Vuông góc', Trine: 'Tam hợp', Sextile: 'Lục hợp',
};

export function aspectLabelVi(type: string): string {
  return ASPECT_VI[type] || type;
}
