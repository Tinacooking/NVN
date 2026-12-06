from __future__ import annotations

import hashlib
import json
from datetime import datetime, timedelta, timezone
from typing import Any

from kerykeion import AspectsFactory, AstrologicalSubjectFactory, EphemerisDataFactory
from kerykeion import PlanetaryReturnFactory
from kerykeion.secondary_progressions import SecondaryProgressionFactory
from kerykeion.transits import TransitsTimeRangeFactory

from astro_service.schemas.astro import SRTimelineRequest, SRTimelineResponse, TimelineEvent, TimelineLocation, TimelineSummary
from astro_service.services.kerykeion_engine import _house_system_id, _point_name

MAJOR_POINTS = ['Sun','Moon','Mercury','Venus','Mars','Jupiter','Saturn','Uranus','Neptune','Pluto','Mean_North_Lunar_Node','True_North_Lunar_Node','Chiron','Ascendant','Medium_Coeli']
ASPECT_SCORE = {'Conjunction': 1.0, 'Opposition': 0.95, 'Square': 0.9, 'Trine': 0.7, 'Sextile': 0.55}
POINT_SCORE = {'Saturn':1.0,'Uranus':1.0,'Neptune':1.0,'Pluto':1.0,'Jupiter':0.85,'Mars':0.75,'Sun':0.7,'Moon':0.6,'Mercury':0.55,'Venus':0.6,'North Node':0.7,'Chiron':0.65,'Ascendant':0.8,'MC':0.8}

_cache: dict[str, tuple[float, dict]] = {}


def _hash(obj: Any) -> str:
    return hashlib.sha256(json.dumps(obj, sort_keys=True, default=str, ensure_ascii=False).encode()).hexdigest()


def _cache_get(key: str):
    item = _cache.get(key)
    if not item: return None
    if item[0] < datetime.now(timezone.utc).timestamp():
        _cache.pop(key, None)
        return None
    return item[1]


def _cache_set(key: str, value: dict, ttl_sec: int):
    _cache[key] = (datetime.now(timezone.utc).timestamp() + ttl_sec, value)


def _birth_subject(inp):
    return AstrologicalSubjectFactory.from_birth_data(
        name=inp.name or 'Natal Chart', year=inp.year, month=inp.month, day=inp.day,
        hour=inp.hour, minute=inp.minute, seconds=inp.second, lng=inp.lng, lat=inp.lat,
        tz_str=inp.tzStr, city=inp.city, nation=inp.nation, online=False,
        zodiac_type=inp.zodiac, houses_system_identifier=_house_system_id(inp.houseSystem),
    )


def _event_score(moving: str, target: str, aspect: str, orb: float, event_type: str) -> float:
    a = ASPECT_SCORE.get(aspect, 0.4)
    m = POINT_SCORE.get(moving, 0.5)
    t = POINT_SCORE.get(target, 0.5)
    orb_score = max(0.1, 1.0 - (abs(orb) / 3.0))
    base = (a * 0.45 + m * 0.25 + t * 0.2 + orb_score * 0.1)
    return round(base + (0.03 if event_type == 'progression' else 0.0), 4)


def _month_key(iso: str) -> str:
    try:
        return iso[:7]
    except Exception:
        return 'unknown'


def _normalize_aspect_name(raw: str) -> str:
    s = str(raw).replace('_', ' ').strip().lower()
    mapping = {'conjunction':'Conjunction','opposition':'Opposition','square':'Square','trine':'Trine','sextile':'Sextile'}
    return mapping.get(s, s.title())


def _event_id(date: str, typ: str, moving: str, target: str, aspect: str) -> str:
    return _hash([date[:10], typ, moving, target, aspect])[:16]


def _build_sr_window(natal_subject, req: SRTimelineRequest):
    ret_factory = PlanetaryReturnFactory(
        natal_subject,
        lng=req.returnLng if req.returnLng is not None else req.natal.lng,
        lat=req.returnLat if req.returnLat is not None else req.natal.lat,
        tz_str=req.returnTzStr or req.natal.tzStr,
        online=False,
    )
    # Exact SR for selected year: search from Jan 1 of (srYear-1) to catch SR occurring early Jan srYear.
    sr_subject = ret_factory.next_return_from_date(req.srYear - 1, 1, 1, return_type='Solar')
    sr_dt = datetime.fromisoformat(str(sr_subject.iso_formatted_utc_datetime).replace('Z', '+00:00'))
    if sr_dt.year < req.srYear:
        sr_subject = ret_factory.next_return_from_date(req.srYear, 1, 1, return_type='Solar')
        sr_dt = datetime.fromisoformat(str(sr_subject.iso_formatted_utc_datetime).replace('Z', '+00:00'))
    search_next = sr_dt + timedelta(days=1)
    sr_next = ret_factory.next_return_from_date(search_next.year, search_next.month, search_next.day, return_type='Solar')
    to_dt = datetime.fromisoformat(str(sr_next.iso_formatted_utc_datetime).replace('Z', '+00:00'))
    if to_dt <= sr_dt:
        sr_next = ret_factory.next_return_from_date(sr_dt.year + 1, sr_dt.month, sr_dt.day, return_type='Solar')
        to_dt = datetime.fromisoformat(str(sr_next.iso_formatted_utc_datetime).replace('Z', '+00:00'))
    if (to_dt - sr_dt).days > 370:
        to_dt = sr_dt + timedelta(days=365)
    return sr_subject, sr_next, sr_dt, to_dt


def _collect_transits(natal_subject, from_dt: datetime, to_dt: datetime, loc: TimelineLocation, step_days: int, max_orb: float):
    ephem = EphemerisDataFactory(
        start_datetime=from_dt, end_datetime=to_dt, step_type='days', step=step_days,
        lat=loc.lat, lng=loc.lng, tz_str=loc.tzStr,
    ).get_ephemeris_data_as_astrological_subjects()
    active_points = [p for p in MAJOR_POINTS if p not in ('Ascendant','Medium_Coeli')]
    active_points = [p for p in active_points if p in natal_subject.active_points]
    factory = TransitsTimeRangeFactory(natal_subject, ephem, active_points=active_points)
    result = factory.get_transit_moments()
    data = result.model_dump() if hasattr(result, 'model_dump') else result.__dict__
    moments = data.get('transits', []) or []
    events: list[TimelineEvent] = []
    seen = set()
    for m in moments:
        date = str(m.get('date', ''))
        for a in m.get('aspects', []) or []:
            moving = _point_name(a.get('p1_name', ''))
            target = _point_name(a.get('p2_name', ''))
            aspect = _normalize_aspect_name(a.get('aspect', ''))
            orb = abs(float(a.get('orbit', 99)))
            if aspect not in ASPECT_SCORE: continue
            if orb > max_orb: continue
            if moving not in POINT_SCORE or target not in POINT_SCORE: continue
            dedupe = (date[:10], 'transit', moving, target, aspect)
            if dedupe in seen: continue
            seen.add(dedupe)
            movement = a.get('aspect_movement')
            if movement not in ('Applying','Separating'): movement = None
            score = _event_score(moving, target, aspect, orb, 'transit')
            events.append(TimelineEvent(id=_event_id(date,'transit',moving,target,aspect), date=date, type='transit', movingPoint=moving, targetPoint=target, aspect=aspect, orb=round(orb,4), movement=movement, score=score, tags=['transit'], note=f"{moving} {aspect} natal {target}"))
    return events


def _collect_progressions(natal_subject, from_dt: datetime, to_dt: datetime, max_orb: float):
    events: list[TimelineEvent] = []
    seen = set()
    # 12 monthly samples in SR window
    for i in range(12):
        sample = from_dt + timedelta(days=30 * i + 15)
        if sample > to_dt: break
        try:
            progressed = SecondaryProgressionFactory.compute(natal_subject, target_iso_utc_datetime=sample.replace(microsecond=0).isoformat().replace('+00:00','Z'))
        except Exception:
            continue
        try:
            aspects = AspectsFactory.dual_chart_aspects(progressed, natal_subject).aspects
        except Exception:
            continue
        date = str(getattr(progressed, 'iso_formatted_utc_datetime', sample.isoformat()))
        for a in aspects or []:
            d = a.model_dump() if hasattr(a, 'model_dump') else a.__dict__
            moving = _point_name(d.get('p1_name', ''))
            target = _point_name(d.get('p2_name', ''))
            aspect = _normalize_aspect_name(d.get('aspect', ''))
            orb = abs(float(d.get('orbit', 99)))
            if moving == target: continue
            if aspect not in ASPECT_SCORE: continue
            if orb > max_orb: continue
            if moving not in POINT_SCORE or target not in POINT_SCORE: continue
            event_date = sample.replace(microsecond=0).isoformat()
            dedupe = (event_date[:10], 'progression', moving, target, aspect)
            if dedupe in seen: continue
            seen.add(dedupe)
            movement = d.get('aspect_movement')
            if movement not in ('Applying','Separating'): movement = None
            score = _event_score(moving, target, aspect, orb, 'progression')
            events.append(TimelineEvent(id=_event_id(event_date,'progression',moving,target,aspect), date=event_date, type='progression', movingPoint=moving, targetPoint=target, aspect=aspect, orb=round(orb,4), movement=movement, score=score, tags=['progression'], note=f"Progressed {moving} {aspect} natal {target}"))
    return events


def sr_timeline(req: SRTimelineRequest, ttl_sec: int = 3600) -> dict:
    key = _hash({'type':'sr-timeline','req':req.model_dump()})
    cached = _cache_get(key)
    if cached: return cached

    natal = _birth_subject(req.natal)
    sr_subject, sr_next, from_dt, to_dt = _build_sr_window(natal, req)
    warnings: list[str] = []

    events: list[TimelineEvent] = []
    try:
        events.extend(_collect_transits(natal, from_dt, to_dt, req.transitLocation, req.stepDays, req.maxOrb))
    except Exception as e:
        warnings.append(f'Transit timeline error: {e}')
    try:
        events.extend(_collect_progressions(natal, from_dt, to_dt, req.maxOrb))
    except Exception as e:
        warnings.append(f'Progression timeline error: {e}')

    events.sort(key=lambda e: (-e.score, e.date))
    top = events[:req.limit]
    top.sort(key=lambda e: e.date)
    by_month: dict[str, int] = {}
    for e in top:
        k = _month_key(e.date)
        by_month[k] = by_month.get(k, 0) + 1

    resp = SRTimelineResponse(
        srYear=req.srYear,
        fromDate=from_dt.isoformat(),
        toDate=to_dt.isoformat(),
        transitLocation=req.transitLocation,
        events=top,
        summary=TimelineSummary(total=len(top), topEvents=sorted(top, key=lambda e:-e.score)[:8], byMonth=by_month),
        warnings=warnings,
    ).model_dump()
    _cache_set(key, resp, ttl_sec)
    return resp
