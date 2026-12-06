import type { AstroChartRequest, AstroChartResponse, AstroSRTimelineRequest, AstroTimelineResponse } from './types';

function errMsg(data: any, fallback: string): string {
  const d = data?.detail ?? data?.error ?? data?.message;
  if (typeof d === 'string' && d.trim()) return d;
  if (d && typeof d === 'object') {
    const msg = d.message || d.error || d.detail;
    if (typeof msg === 'string' && msg.trim()) return msg;
    try { return JSON.stringify(d); } catch { return fallback; }
  }
  return fallback;
}

export async function fetchAstroChart(req: AstroChartRequest): Promise<AstroChartResponse> {
  const res = await fetch('/api/astro/chart', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(req),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(errMsg(data, `Không thể tạo lá số Astro (HTTP ${res.status})`));
  }
  return data as AstroChartResponse;
}

export async function fetchAstroTimeline(req: AstroSRTimelineRequest): Promise<AstroTimelineResponse> {
  const res = await fetch('/api/astro/timeline', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(req),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(errMsg(data, `Không thể tạo timeline bước ngoặt (HTTP ${res.status})`));
  }
  return data as AstroTimelineResponse;
}
