import json, os, sys
from http.server import BaseHTTPRequestHandler
ROOT = os.path.dirname(os.path.dirname(__file__))
if ROOT not in sys.path:
    sys.path.insert(0, ROOT)

from astro_service.schemas.astro import BirthInput
from astro_service.services.kerykeion_engine import natal_chart
from astro_service.core.config import CACHE_TTL_SEC


class handler(BaseHTTPRequestHandler):
    def do_POST(self):
        try:
            length = int(self.headers.get('content-length') or 0)
            body = self.rfile.read(length) if length else b'{}'
            payload = json.loads(body.decode('utf-8'))
            inp = BirthInput(**payload)
            data = natal_chart(inp, ttl_sec=CACHE_TTL_SEC)
            out = json.dumps(data).encode('utf-8')
            self.send_response(200)
            self.send_header('Content-Type', 'application/json')
            self.send_header('Content-Length', str(len(out)))
            self.end_headers()
            self.wfile.write(out)
        except Exception as e:
            out = json.dumps({'error': 'Natal chart generation failed', 'detail': str(e)}).encode('utf-8')
            self.send_response(500)
            self.send_header('Content-Type', 'application/json')
            self.send_header('Content-Length', str(len(out)))
            self.end_headers()
            self.wfile.write(out)

    def do_GET(self):
        out = json.dumps({'ok': True, 'endpoint': 'natal'}).encode('utf-8')
        self.send_response(200)
        self.send_header('Content-Type', 'application/json')
        self.send_header('Content-Length', str(len(out)))
        self.end_headers()
        self.wfile.write(out)
