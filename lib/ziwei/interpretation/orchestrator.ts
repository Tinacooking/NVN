import { getAIConfig, isGeminiEnabled, isOpenRouterEnabled } from '@/lib/ai/config';
import { cacheGet, cacheSet, makeCacheKey } from './cache';
import { geminiAdapter, buildInterpretationPrompt } from './providers/gemini';
import { renderHeming, renderInterpretation } from './rule-renderer';
import type { HemingRequest, InterpretationRequest, InterpretationResult, XiaoLiuRenRequest } from './types';

async function generateOpenRouter(input: InterpretationRequest | HemingRequest | XiaoLiuRenRequest): Promise<string> {
  const config = getAIConfig();
  if (!config.openRouterApiKey) throw new Error('Missing OPENROUTER_API_KEY');
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), config.timeoutMs);
  try {
    const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${config.openRouterApiKey}`,
        'HTTP-Referer': process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000',
        'X-Title': 'NVN XiaoLiuRen',
      },
      body: JSON.stringify({
        model: config.openRouterModel,
        messages: [{ role: 'user', content: buildInterpretationPrompt(input) }],
        temperature: 0.4,
        max_tokens: 2048,
      }),
      signal: controller.signal,
    });
    if (!res.ok) throw new Error(`OpenRouter HTTP ${res.status}: ${await res.text()}`);
    const data = await res.json();
    const text = data?.choices?.[0]?.message?.content?.trim();
    if (!text) throw new Error('Empty OpenRouter response');
    return text;
  } finally {
    clearTimeout(timer);
  }
}

function getProviderConfig() {
  const config = getAIConfig();
  const override = process.env.XIAOLIUREN_AI_PROVIDER as typeof config.provider | undefined;
  const provider = override === 'gemini' || override === 'openrouter' || override === 'rule' ? override : config.provider;
  const openRouterModel = process.env.XIAOLIUREN_OPENROUTER_MODEL || config.openRouterModel;
  return { ...config, provider, openRouterModel };
}

async function runWithFallback<T extends InterpretationRequest | HemingRequest | XiaoLiuRenRequest>(
  input: T,
  renderRule: (input: T) => string,
  kind: 'interpret' | 'heming',
): Promise<InterpretationResult> {
  const config = getProviderConfig();
  const lang = input.lang ?? 'zh';
  const msg = 'messages' in input ? (input as InterpretationRequest).messages?.slice(-1) : undefined;
  const q = (input as any).question;
  const xlr = 'result' in input ? (input as XiaoLiuRenRequest).result?.finalPalace?.nameVi : undefined;
  const key = makeCacheKey([kind, config.promptVersion, config.provider, config.openRouterModel, config.geminiModel, lang, q, msg, xlr]);
  const cached = cacheGet(key);
  if (cached) return { text: cached, provider: config.provider === 'rule' ? 'rule' : config.provider, promptVersion: config.promptVersion, cacheHit: true };

  if (config.provider === 'openrouter' && config.openRouterApiKey) {
    try {
      const text = await generateOpenRouter(input as any);
      cacheSet(key, text, config.cacheTtlSec);
      return { text, provider: 'openrouter', promptVersion: config.promptVersion, cacheHit: false };
    } catch {
      // Fall through to deterministic rule-based rendering.
    }
  }
  if (config.provider === 'gemini' && config.geminiApiKey) {
    try {
      const text = await geminiAdapter.generate(input as any);
      cacheSet(key, text, config.cacheTtlSec);
      return { text, provider: 'gemini', promptVersion: config.promptVersion, cacheHit: false };
    } catch {
      // Fall through to deterministic rule-based rendering.
    }
  }

  const text = renderRule(input);
  cacheSet(key, text, config.cacheTtlSec);
  return { text, provider: 'rule', promptVersion: config.promptVersion, cacheHit: false };
}

export async function interpret(input: InterpretationRequest): Promise<InterpretationResult> {
  return runWithFallback({ ...input, lang: input.lang ?? 'zh' }, renderInterpretation, 'interpret');
}

export async function interpretHeming(input: HemingRequest): Promise<InterpretationResult> {
  return runWithFallback({ ...input, lang: input.lang ?? 'zh' }, renderHeming, 'heming');
}

function renderXiaoLiuRen(input: XiaoLiuRenRequest): string {
  const r = input.result; const f = r.finalPalace; const q = input.question?.trim();
  const name = f.nameVi || 'Quẻ';
  const verdict = f.verdictVi || f.verdictZh || '';
  const summary = f.summaryVi || f.summaryZh || '';
  const verse = f.verseVi || '';
  const domains = f.domains || {};
  const action = /Đại An|Tiểu Cát|Tốc Hỷ/.test(name)
    ? 'Có thể tiến hành, nhưng nên làm rõ điều kiện và giữ nhịp chắc chắn.'
    : /Lưu Liên/.test(name)
    ? 'Nên chậm lại, kiểm tra thông tin, tránh ép tiến độ.'
    : /Xích Khẩu/.test(name)
    ? 'Nên giữ lời, tránh tranh luận nóng; ưu tiên văn bản/rõ ràng.'
    : 'Nên tạm dừng quyết định lớn, quan sát thêm tín hiệu trước khi hành động.';
  const timing = /Tốc Hỷ/.test(name) ? 'Tín hiệu đến nhanh, thường trong thời gian ngắn khi điều kiện đủ.'
    : /Lưu Liên/.test(name) ? 'Việc có xu hướng chậm, cần thêm thời gian hoặc vòng trao đổi nữa.'
    : /Không Vong/.test(name) ? 'Chưa phải lúc chín; nên đợi thông tin rõ hơn hoặc chu kỳ mới.'
    : 'Thời điểm tương đối ổn, thuận khi bạn chuẩn bị kỹ.';
  const situation = q
    ? `Với câu hỏi "${q}", quẻ cho thấy trọng tâm của bạn đang nằm ở: ${domains.careerVi || domains.wealthVi || summary} Bạn nên nhìn việc này qua khí của quẻ **${name}**: điều gì thuận thì tận dụng, điều gì còn mờ thì chưa vội chốt.`
    : `Nếu bạn đang cân nhắc một việc quan trọng, quẻ **${name}** cho thấy: ${domains.careerVi || summary}`;

  return [
    `## 1. Kết luận nhanh`,
    q ? `Với việc bạn hỏi "${q}", quẻ **${name}** đang nghiêng về **${verdict}**.` : `Quẻ **${name}** của bạn đang nghiêng về **${verdict}**.`,
    `${summary}`,
    '',
    `## 2. Ý nghĩa quẻ ${name}`,
    `**${name}** (${f.nameZh || ''}) là Mạt truyền, nơi kết quả của quẻ hiện ra. Quẻ mang ngũ hành **${f.elementVi || ''}**, phương vị **${f.directionVi || ''}**.`,
    verse ? `${verse}` : '',
    `Sơ truyền **${r.monthPalace?.nameVi || ''}** cho thấy điểm khởi đầu, Trung truyền **${r.dayPalace?.nameVi || ''}** phản ánh diễn biến ở giữa, còn Mạt truyền **${name}** là chỗ việc sẽ chốt lại. Vì vậy, quẻ này không chỉ báo kết quả, mà còn nhắc bạn cách đi qua quá trình.`,
    '',
    `## 3. Luận theo tình huống của bạn`,
    situation,
    '',
    `## 4. Dấu hiệu & thời điểm`,
    `- **Thời điểm:** ${timing}`,
    /Tốc Hỷ|Đại An|Tiểu Cát/.test(name)
      ? `- **Dấu hiệu thuận:** bạn nhận được phản hồi rõ, người liên quan hợp tác, thông tin các bên khớp nhau.`
      : `- **Dấu hiệu chưa thuận:** thông tin còn mập mờ, phải hỏi đi hỏi lại, hoặc việc có cảm giác bị kéo dài.`,
    `- **Nên chú ý:** ${domains.travelVi || domains.lostVi || 'khi có tín hiệu rõ ràng thì mới quyết định.'}`,
    '',
    `## 5. Lời khuyên cho bạn`,
    `- ${action}`,
    `- ${domains.careerVi ? `Về việc chính: ${domains.careerVi}` : 'Làm rõ mục tiêu và điều kiện trước khi hành động.'}`,
    `- ${domains.wealthVi ? `Về tài lộc/chi phí: ${domains.wealthVi}` : 'Tránh quyết định tiền bạc khi chưa đủ dữ kiện.'}`,
    `- ${domains.healthVi ? `Về tâm thế/sức khỏe: ${domains.healthVi}` : 'Giữ tâm ổn, tránh nóng vội.'}`,
    '',
    '*Quẻ Tiểu Lục Nhâm mang tính tham khảo, nên kết hợp hoàn cảnh thực tế.*',
  ].filter(Boolean).join('\n');
}

export async function interpretXiaoLiuRen(input: XiaoLiuRenRequest): Promise<InterpretationResult> {
  return runWithFallback({ ...input, lang: input.lang ?? 'vi' }, renderXiaoLiuRen, 'interpret');
}
