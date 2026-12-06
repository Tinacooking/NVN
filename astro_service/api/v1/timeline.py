from fastapi import APIRouter, HTTPException

from astro_service.core.config import CACHE_TTL_SEC
from astro_service.schemas.astro import SRTimelineRequest
from astro_service.services.kerykeion_timeline import sr_timeline

router = APIRouter(prefix='/v1/timeline', tags=['timeline'])

@router.post('/sr')
def post_sr_timeline(inp: SRTimelineRequest):
    try:
        return sr_timeline(inp, ttl_sec=CACHE_TTL_SEC)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f'SR timeline generation failed: {e}')
