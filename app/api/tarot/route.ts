import { NextRequest } from 'next/server';
import { interpretTarot } from '@/lib/tarot/interpretation/orchestrator';
import type { TarotInterpretationRequest } from '@/lib/tarot/interpretation/types';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json() as TarotInterpretationRequest;
    if (!body?.cards?.length || !body?.spread?.id || !body?.deck?.id) {
      return new Response(JSON.stringify({ error: 'Invalid tarot payload' }), { status: 400 });
    }
    const result = await interpretTarot({ ...body, lang: 'vi' });
    const encoder = new TextEncoder();
    const chunks = result.text.match(/[\s\S]{1,20}/g) ?? [result.text];
    const stream = new ReadableStream({
      async start(controller) {
        for (const chunk of chunks) {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ delta: { text: chunk } })}\n\n`));
          await new Promise((r) => setTimeout(r, 12));
        }
        controller.enqueue(encoder.encode('data: [DONE]\n\n'));
        controller.close();
      },
    });
    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream; charset=utf-8',
        'Cache-Control': 'no-cache, no-transform',
        Connection: 'keep-alive',
        'X-Interpretation-Provider': result.provider,
        'X-Interpretation-Cache': result.cacheHit ? 'hit' : 'miss',
      },
    });
  } catch (e: any) {
    console.error('[tarot-api]', e);
    return new Response(JSON.stringify({ error: 'Tarot analysis failed', detail: String(e?.message || e) }), { status: 500 });
  }
}
