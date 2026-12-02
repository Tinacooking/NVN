export type AstroChartType = 'natal' | 'solar-return';

export type AstroGender = 'male' | 'female' | 'other';

export interface AstroBirthInput {
  name?: string;
  gender?: AstroGender;
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second?: number;
  lat: number;
  lng: number;
  tzStr: string;
  city?: string;
  nation?: string;
  houseSystem?: 'Placidus' | 'WholeSign';
  zodiac?: 'Tropical';
}

export interface AstroSolarReturnInput extends AstroBirthInput {
  returnYear: number;
  returnLat?: number;
  returnLng?: number;
  returnTzStr?: string;
  returnCity?: string;
  returnNation?: string;
  wheel?: 'single' | 'dual';
}

export interface AstroPlanet {
  name: string; // English
  signVi: string;
  degree: number;
  absLon: number;
  house: number | null;
  retrograde: boolean;
}

export interface AstroHouse {
  house: number;
  signVi: string;
  degree: number;
  absLon: number;
}

export interface AstroAspect {
  p1: string;
  p2: string;
  type: string;
  orb: number;
  applying?: boolean | null;
}

export interface AstroSubject {
  name?: string;
  dateTimeText: string;
  locationText: string;
  tzStr: string;
}

export interface AstroMeta {
  source: 'kerykeion';
  engineVersion: string;
  chartType: AstroChartType;
  zodiac: string;
  houseSystem: string;
  returnYear?: number | null;
  wheel?: string | null;
}

export interface AstroChartResponse {
  chartType: AstroChartType;
  svg: string;
  subject: AstroSubject;
  planets: AstroPlanet[];
  houses: AstroHouse[];
  aspects: AstroAspect[];
  meta: AstroMeta;
}

export interface AstroChartRequest {
  chartType: AstroChartType;
  input: AstroBirthInput | AstroSolarReturnInput;
}

export interface AstroTimelineLocation {
  lat: number;
  lng: number;
  tzStr: string;
  city?: string;
  nation?: string;
}

export interface AstroTimelineEvent {
  id: string;
  date: string;
  type: 'transit' | 'progression';
  movingPoint: string;
  targetPoint: string;
  aspect: string;
  orb: number;
  movement?: 'Applying' | 'Separating' | null;
  score: number;
  tags?: string[];
  note?: string | null;
}

export interface AstroTimelineSummary {
  total: number;
  topEvents: AstroTimelineEvent[];
  byMonth: Record<string, number>;
}

export interface AstroTimelineResponse {
  srYear: number;
  fromDate: string;
  toDate: string;
  transitLocation: AstroTimelineLocation;
  events: AstroTimelineEvent[];
  summary: AstroTimelineSummary;
  warnings: string[];
}

export interface AstroSRTimelineRequest {
  natal: AstroBirthInput;
  srYear: number;
  returnLat?: number;
  returnLng?: number;
  returnTzStr?: string;
  returnCity?: string;
  returnNation?: string;
  transitLocation: AstroTimelineLocation;
  stepDays?: number;
  maxOrb?: number;
  limit?: number;
}
