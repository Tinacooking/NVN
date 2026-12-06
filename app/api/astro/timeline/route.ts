import { NextRequest } from 'next/server';

const ASTRO_TIMELINE_TIMEOUT_MS = Number.parseInt(process.env.ASTRO_TIMELINE_TIMEOUT_MS || '90000', 10);

function astroBase(req: NextRequest) {
  const env = process.env.ASTRO_SERVICE_URL;
  if (env) return env.replace(/\/$/, '');
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
  const host = req.headers.get('host');
  if (host) {
    const proto = req.headers.get('x-forwarded-proto') || 'http';
    const isLocalDev = /^(localhost|127\.0\.0\.1)(:3000|:3001)?$/.test(host);
    if (!isLocalDev || process.env.VERCEL) return `${proto}://${host}`;
  }
  return 'http://127.0.0.1:8011';
}

function bad(msg: string, status = 400) {
  return new Response(JSON.stringify({ error: msg }), { status, headers: { 'Content-Type': 'application/json' } });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const natal = body?.natal;
    const transitLocation = body?.transitLocation;
    const srYear = Number(body?.srYear);
    if (!natal || typeof natal !== 'object') return bad('Missing natal');
    if (!transitLocation || typeof transitLocation !== 'object') return bad('Missing transitLocation');
    if (!srYear || srYear < 1 || srYear > 3000) return bad('Invalid srYear');
    for (const k of ['year','month','day','hour','minute','lat','lng','tzStr']) {
      if (natal[k] === undefined || natal[k] === null || natal[k] === '') return bad(`Missing natal.${k}`);
    }
    for (const k of ['lat','lng','tzStr']) {
      if (transitLocation[k] === undefined || transitLocation[k] === null || transitLocation[k] === '') return bad(`Missing transitLocation.${k}`);
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), Number.isFinite(ASTRO_TIMELINE_TIMEOUT_MS) ? ASTRO_TIMELINE_TIMEOUT_MS : 90000);
    const bypass = process.env.VERCEL_AUTOMATION_BYPASS_SECRET || process.env.VERCEL_PROTECTION_BYPASS;
    const upstream = await fetch(`${astroBase(req)}/v1/timeline/sr`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(bypass ? { 'x-vercel-protection-bypass': bypass, 'x-vercel-set-bypass-cookie': 'true' } : {}),
      },
      body: JSON.stringify(body),
      signal: controller.signal,
      cache: 'no-store',
    }).finally(() => clearTimeout(timer));

    const data = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      const detail = typeof data?.detail === 'string' ? data.detail : (data?.detail?.message || data?.error || upstream.statusText);
      return new Response(JSON.stringify({ error: 'Astro timeline service error', detail }), {
        status: upstream.status >= 400 ? upstream.status : 502,
        headers: { 'Content-Type': 'application/json' },
      });
    }
    return new Response(JSON.stringify(data), { status: 200, headers: { 'Content-Type': 'application/json' } });
  } catch (e: any) {
    const msg = e?.name === 'AbortError' ? 'Astro timeline timeout' : String(e?.message || e);
    return new Response(JSON.stringify({ error: 'Astro timeline failed', detail: msg }), { status: 502, headers: { 'Content-Type': 'application/json' } });
  }
}
