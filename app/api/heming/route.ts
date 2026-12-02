import { NextRequest } from 'next/server';
import type { ZiweiChart } from '@/lib/ziwei/types';
import { interpretHeming } from '@/lib/ziwei/interpretation/orchestrator';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const chartA = body?.chartA as ZiweiChart | undefined;
    const chartB = body?.chartB as ZiweiChart | undefined;
    const question = typeof body?.question === 'string' ? body.question : undefined;
    const lang: 'vi' | 'zh' = body?.lang === 'vi' ? 'vi' : 'zh';
    if (!chartA || !chartB) {
      return new Response(JSON.stringify({ error: 'Both chartA and chartB are required' }), { status: 400 });
    }

    const result = await interpretHeming({ chartA, chartB, question, lang });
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
  } catch {
    return new Response(JSON.stringify({ error: 'Heming analysis failed' }), { status: 500 });
  }
}
