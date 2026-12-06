from fastapi import APIRouter, HTTPException

from astro_service.core.config import CACHE_TTL_SEC
from astro_service.schemas.astro import BirthInput, SolarReturnInput
from astro_service.services.kerykeion_engine import natal_chart, solar_return_chart

router = APIRouter(prefix='/v1/chart', tags=['charts'])

@router.post('/natal')
def post_natal(inp: BirthInput):
    try:
        return natal_chart(inp, ttl_sec=CACHE_TTL_SEC)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f'Natal chart generation failed: {e}')

@router.post('/solar-return')
def post_solar_return(inp: SolarReturnInput):
    try:
        return solar_return_chart(inp, ttl_sec=CACHE_TTL_SEC)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f'Solar return chart generation failed: {e}')
