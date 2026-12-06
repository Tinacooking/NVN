import os

def _int(name: str, default: int) -> int:
    try:
        return int(os.getenv(name, str(default)))
    except Exception:
        return default

PORT = _int('PORT', 8011)
CORS_ORIGINS = [s.strip() for s in os.getenv('CORS_ORIGINS', 'http://localhost:3000,http://localhost:3001').split(',') if s.strip()]
CACHE_TTL_SEC = _int('CACHE_TTL_SEC', 3600)
DEFAULT_HOUSE_SYSTEM = os.getenv('DEFAULT_HOUSE_SYSTEM', 'Placidus')
DEFAULT_ZODIAC = os.getenv('DEFAULT_ZODIAC', 'Tropical')
