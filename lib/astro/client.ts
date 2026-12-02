import type { AstroChartRequest, AstroChartResponse, AstroSRTimelineRequest, AstroTimelineResponse } from './types';

export async function fetchAstroChart(req: AstroChartRequest): Promise<AstroChartResponse> {
  const res = await fetch('/api/astro/chart', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(req),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.detail || data?.error || 'Không thể tạo lá số Astro');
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
    throw new Error(data?.detail || data?.error || 'Không thể tạo timeline bước ngoặt');
  }
  return data as AstroTimelineResponse;
}
