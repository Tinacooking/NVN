import { VN_LOCATION_GROUPS, type LocationGroup } from './locations-vn';

export interface CityInfo {
  name: string;
  longitude: number;
  utcOffsetMinutes: number;
  timezone: string;
}

export interface ProvinceInfo {
  name: string;
  cities: CityInfo[];
}

export const PROVINCES: ProvinceInfo[] = VN_LOCATION_GROUPS.map((group: LocationGroup) => ({
  name: group.name,
  cities: group.locations.map((location) => ({
    name: location.name,
    longitude: location.longitude,
    utcOffsetMinutes: location.utcOffsetMinutes,
    timezone: location.timezone,
  })),
}));

export function findLocation(province?: string, city?: string) {
  if (!province) return undefined;
  const group = VN_LOCATION_GROUPS.find((g) => g.name === province);
  const location = group?.locations.find((l) => l.name === city) ?? group?.locations[0];
  if (!location) return undefined;
  return {
    province: group!.name,
    city: location.name,
    longitude: location.longitude,
    utcOffsetMinutes: location.utcOffsetMinutes,
    timezone: location.timezone,
  };
}
