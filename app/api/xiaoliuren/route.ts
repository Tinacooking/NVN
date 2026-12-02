import { NextRequest } from 'next/server';
import { interpretXiaoLiuRen } from '@/lib/ziwei/interpretation/orchestrator';
import type { XiaoLiuRenRequest } from '@/lib/ziwei/interpretation/types';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json() as XiaoLiuRenRequest;
    if (!body?.result?.finalPalace) {
      return new Response(JSON.stringify({ error: 'Invalid xiaoliuren payload' }), { status: 400 });
    }
    const result = await interpretXiaoLiuRen({ ...body, lang: body.lang === 'zh' ? 'zh' : 'vi' });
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
    console.error('[xiaoliuren-api]', e);
    return new Response(JSON.stringify({ error: 'XiaoLiuRen analysis failed', detail: String(e?.message || e) }), { status: 500 });
  }
}
