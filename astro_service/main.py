from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from astro_service.api.v1.charts import router as charts_router
from astro_service.api.v1.timeline import router as timeline_router
from astro_service.core.config import CORS_ORIGINS

app = FastAPI(title='NVN Astro Service', version='0.1.0')
app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=['*'],
    allow_headers=['*'],
)

@app.get('/health')
def health():
    return {'ok': True}

app.include_router(charts_router)
app.include_router(timeline_router)
