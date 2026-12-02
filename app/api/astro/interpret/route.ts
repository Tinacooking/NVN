import { NextRequest } from 'next/server';
import { interpretAstroStream } from '@/lib/astro/interpretation/orchestrator';
import type { AstroInterpretationRequest } from '@/lib/astro/interpretation/types';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json() as AstroInterpretationRequest;
    if (!body?.chart?.planets?.length || !body?.chart?.chartType) {
      return new Response(JSON.stringify({ error: 'Invalid astro payload' }), { status: 400, headers: { 'Content-Type': 'application/json' } });
    }
    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        const t0 = Date.now();
        try {
          for await (const ev of interpretAstroStream({ ...body, lang: 'vi' })) {
            controller.enqueue(encoder.encode(`data: ${JSON.stringify(ev)}\n\n`));
          }
        } catch (e: any) {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ error: String(e?.message || e) })}\n\n`));
        } finally {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ timingMs: Date.now() - t0 })}\n\n`));
          controller.enqueue(encoder.encode('data: [DONE]\n\n'));
          controller.close();
        }
      },
    });
    return new Response(stream, {
      headers: { 'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-cache, no-transform', Connection: 'keep-alive' },
    });
  } catch (e: any) {
    return new Response(JSON.stringify({ error: 'Astro interpretation failed', detail: String(e?.message || e) }), { status: 500, headers: { 'Content-Type': 'application/json' } });
  }
}
