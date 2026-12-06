from __future__ import annotations

import hashlib
import json
import time
from dataclasses import dataclass
from typing import Any

from kerykeion import AstrologicalSubjectFactory, ChartDataFactory, ChartDrawer
from kerykeion import PlanetaryReturnFactory
import kerykeion

from astro_service.schemas.astro import AstroAspect, AstroChartResponse, AstroHouse, AstroMeta, AstroPlanet, AstroSubject, BirthInput, SolarReturnInput

SIGN_VI = {
    'Ari': 'Bạch Dương', 'Tau': 'Kim Ngưu', 'Gem': 'Song Tử', 'Can': 'Cự Giải',
    'Leo': 'Sư Tử', 'Vir': 'Xử Nữ', 'Lib': 'Thiên Bình', 'Sco': 'Bọ Cạp',
    'Sag': 'Nhân Mã', 'Cap': 'Ma Kết', 'Aqu': 'Bảo Bình', 'Pis': 'Song Ngư',
}

ASPECT_EN = {
    'conjunction': 'Conjunction', 'opposition': 'Opposition', 'square': 'Square',
    'trine': 'Trine', 'sextile': 'Sextile', 'quincunx': 'Quincunx',
    'semi-sextile': 'Semi-sextile', 'semi-square': 'Semi-square', 'sesquiquadrate': 'Sesquiquadrate',
}

POINT_NAME_EN = {
    'Sun': 'Sun', 'Moon': 'Moon', 'Mercury': 'Mercury', 'Venus': 'Venus', 'Mars': 'Mars',
    'Jupiter': 'Jupiter', 'Saturn': 'Saturn', 'Uranus': 'Uranus', 'Neptune': 'Neptune', 'Pluto': 'Pluto',
    'Mean_North_Lunar_Node': 'North Node', 'True_North_Lunar_Node': 'North Node',
    'Mean_South_Lunar_Node': 'South Node', 'True_South_Lunar_Node': 'South Node',
    'Chiron': 'Chiron', 'Ascendant': 'Ascendant', 'Medium_Coeli': 'MC', 'Descendant': 'Descendant', 'Imum_Coeli': 'IC',
}

PLANET_ORDER = ['Sun','Moon','Mercury','Venus','Mars','Jupiter','Saturn','Uranus','Neptune','Pluto','Mean_North_Lunar_Node','True_North_Lunar_Node','Chiron']
HOUSE_ATTRS = ['first_house','second_house','third_house','fourth_house','fifth_house','sixth_house','seventh_house','eighth_house','ninth_house','tenth_house','eleventh_house','twelfth_house']

@dataclass
class CacheItem:
    value: dict
    expires_at: float

_cache: dict[str, CacheItem] = {}

def _cache_get(key: str):
    item = _cache.get(key)
    if not item: return None
    if item.expires_at < time.time():
        _cache.pop(key, None)
        return None
    return item.value

def _cache_set(key: str, value: dict, ttl_sec: int):
    _cache[key] = CacheItem(value=value, expires_at=time.time() + ttl_sec)

def _hash(obj: Any) -> str:
    raw = json.dumps(obj, sort_keys=True, ensure_ascii=False, default=str)
    return hashlib.sha256(raw.encode('utf-8')).hexdigest()

def _num(v: Any, default: float = 0.0) -> float:
    try:
        if v is None: return default
        return float(v)
    except Exception:
        return default

def _sign_vi(sign: Any) -> str:
    if sign is None: return ''
    s = str(sign)
    return SIGN_VI.get(s, SIGN_VI.get(s[:3], s))

def _point_name(name: Any) -> str:
    s = str(name)
    return POINT_NAME_EN.get(s, s.replace('_', ' '))

def _subject_from_birth(inp: BirthInput):
    return AstrologicalSubjectFactory.from_birth_data(
        name=inp.name or 'Natal Chart',
        year=inp.year, month=inp.month, day=inp.day,
        hour=inp.hour, minute=inp.minute, seconds=inp.second,
        lng=inp.lng, lat=inp.lat,
        tz_str=inp.tzStr,
        city=inp.city, nation=inp.nation,
        online=False,
        zodiac_type=inp.zodiac,
        houses_system_identifier=_house_system_id(inp.houseSystem),
    )

def _house_system_id(name: str) -> str:
    n = (name or 'Placidus').strip().lower()
    if n in ['p', 'placidus']: return 'P'
    if n in ['w', 'whole', 'whole sign', 'wholesign']: return 'W'
    if n in ['k', 'koch']: return 'K'
    if n in ['r', 'regiomontanus']: return 'R'
    if n in ['c', 'campanus']: return 'C'
    return 'P'

def _normalize_subject(subject: Any, fallback_name: str, tz: str) -> AstroSubject:
    dt = getattr(subject, 'iso_formatted_local_datetime', None) or getattr(subject, 'iso_formatted_utc_datetime', None)
    city = getattr(subject, 'city', None)
    nation = getattr(subject, 'nation', None)
    lat = getattr(subject, 'lat', None)
    lng = getattr(subject, 'lng', None)
    loc_parts = [p for p in [city, nation] if p]
    if lat is not None and lng is not None:
        loc_parts.append(f"{float(lat):.4f}, {float(lng):.4f}")
    return AstroSubject(
        name=getattr(subject, 'name', None) or fallback_name,
        gender=getattr(subject, 'gender', None),
        dateTimeText=str(dt or ''),
        locationText=' · '.join(loc_parts) if loc_parts else '',
        tzStr=str(getattr(subject, 'tz_str', None) or tz),
    )

def _extract_planets(subject: Any) -> list[AstroPlanet]:
    planets: list[AstroPlanet] = []
    for key in PLANET_ORDER:
        pt = getattr(subject, key.lower(), None)
        if pt is None:
            continue
        name = _point_name(getattr(pt, 'name', key))
        if any(p.name == name for p in planets):
            continue
        planets.append(AstroPlanet(
            name=name,
            signVi=_sign_vi(getattr(pt, 'sign', None)),
            degree=round(_num(getattr(pt, 'position', None)), 4),
            absLon=round(_num(getattr(pt, 'abs_pos', None)), 4),
            house=_house_num(getattr(pt, 'house', None)),
            retrograde=bool(getattr(pt, 'retrograde', False)),
        ))
    return planets

def _house_num(h: Any) -> int | None:
    if h is None: return None
    if isinstance(h, (int, float)): return int(h)
    s = str(h)
    mapping = {'First_House':1,'Second_House':2,'Third_House':3,'Fourth_House':4,'Fifth_House':5,'Sixth_House':6,'Seventh_House':7,'Eighth_House':8,'Ninth_House':9,'Tenth_House':10,'Eleventh_House':11,'Twelfth_House':12}
    return mapping.get(s)

def _extract_houses(subject: Any) -> list[AstroHouse]:
    houses = []
    for i, attr in enumerate(HOUSE_ATTRS, start=1):
        h = getattr(subject, attr, None)
        if h is None: continue
        houses.append(AstroHouse(
            house=i,
            signVi=_sign_vi(getattr(h, 'sign', None)),
            degree=round(_num(getattr(h, 'position', None)), 4),
            absLon=round(_num(getattr(h, 'abs_pos', None)), 4),
        ))
    return houses

def _extract_aspects(chart_data: Any) -> list[AstroAspect]:
    aspects = []
    for a in getattr(chart_data, 'aspects', []) or []:
        p1 = _point_name(getattr(a, 'p1_name', ''))
        p2 = _point_name(getattr(a, 'p2_name', ''))
        if not p1 or not p2: continue
        raw_type = str(getattr(a, 'aspect', ''))
        aspects.append(AstroAspect(
            p1=p1, p2=p2,
            type=ASPECT_EN.get(raw_type.lower(), raw_type.replace('_',' ').title()),
            orb=round(_num(getattr(a, 'orbit', None)), 4),
            applying=getattr(a, 'aspect_movement', None) == 'Applying' if getattr(a, 'aspect_movement', None) else None,
        ))
    aspects.sort(key=lambda x: x.orb)
    return aspects[:36]

def _chart_response(chart_type: str, subject: Any, chart_data: Any, svg: str, tz: str, gender: str | None = None, return_year: int | None = None, wheel: str | None = None) -> dict:
    meta = AstroMeta(
        source='kerykeion',
        engineVersion=str(getattr(kerykeion, '__version__', 'unknown')),
        chartType=chart_type,  # type: ignore
        zodiac=str(getattr(chart_data, 'zodiac_type', getattr(subject, 'zodiac_type', 'Tropical'))),
        houseSystem=str(getattr(chart_data, 'houses_system_name', getattr(subject, 'houses_system_name', 'Placidus'))),
        returnYear=return_year,
        wheel=wheel,
    )
    subj = _normalize_subject(subject, 'Solar Return' if chart_type == 'solar-return' else 'Natal Chart', tz)
    if gender: subj = AstroSubject(**{**subj.model_dump(), 'gender': gender})
    resp = AstroChartResponse(
        chartType=chart_type,  # type: ignore
        svg=svg,
        subject=subj,
        planets=_extract_planets(subject),
        houses=_extract_houses(subject),
        aspects=_extract_aspects(chart_data),
        meta=meta,
    )
    return resp.model_dump()

def natal_chart(inp: BirthInput, ttl_sec: int = 3600) -> dict:
    key = _hash({'type':'natal','inp':inp.model_dump()})
    cached = _cache_get(key)
    if cached: return cached
    subject = _subject_from_birth(inp)
    chart_data = ChartDataFactory.create_natal_chart_data(subject)
    drawer = ChartDrawer(chart_data=chart_data)
    svg = drawer.generate_svg_string(minify=True)
    value = _chart_response('natal', subject, chart_data, svg, inp.tzStr, gender=inp.gender)
    _cache_set(key, value, ttl_sec)
    return value

def solar_return_chart(inp: SolarReturnInput, ttl_sec: int = 3600) -> dict:
    key = _hash({'type':'solar-return','inp':inp.model_dump()})
    cached = _cache_get(key)
    if cached: return cached
    natal = _subject_from_birth(inp)
    return_factory = PlanetaryReturnFactory(
        natal,
        lng=inp.returnLng if inp.returnLng is not None else inp.lng,
        lat=inp.returnLat if inp.returnLat is not None else inp.lat,
        tz_str=inp.returnTzStr or inp.tzStr,
        online=False,
    )
    sr_subject = return_factory.next_return_from_date(inp.returnYear, 1, 1, return_type='Solar')
    if inp.wheel == 'dual':
        chart_data = ChartDataFactory.create_return_chart_data(natal, sr_subject)
    else:
        chart_data = ChartDataFactory.create_single_wheel_return_chart_data(sr_subject)
    drawer = ChartDrawer(chart_data=chart_data)
    svg = drawer.generate_svg_string(minify=True)
    value = _chart_response('solar-return', sr_subject, chart_data, svg, inp.returnTzStr or inp.tzStr, gender=inp.gender, return_year=inp.returnYear, wheel=inp.wheel)
    _cache_set(key, value, ttl_sec)
    return value
