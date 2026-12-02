import { NextRequest } from 'next/server';
import type { ZiweiChart } from '@/lib/ziwei/types';
import { interpret } from '@/lib/ziwei/interpretation/orchestrator';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const chart = body?.chart as ZiweiChart | undefined;
    const messages = (body?.messages ?? []) as { role: string; content: string }[];
    const lang: 'vi' | 'zh' = body?.lang === 'vi' ? 'vi' : 'zh';
    if (!chart || !Array.isArray(chart.palaces) || chart.palaces.length === 0) {
      return new Response(JSON.stringify({ error: 'Invalid chart payload' }), { status: 400 });
    }

    const result = await interpret({ chart, messages, lang });
    const encoder = new TextEncoder();
    const chunks = result.text.match(/[\s\S]{1,18}/g) ?? [result.text];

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
    return new Response(JSON.stringify({ error: 'Interpretation failed' }), { status: 500 });
  }
}
