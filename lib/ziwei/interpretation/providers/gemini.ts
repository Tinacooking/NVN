import type { HemingRequest, InterpretationRequest, XiaoLiuRenRequest } from '../types';
import { getAIConfig } from '@/lib/ai/config';

export function buildInterpretationPrompt(input: InterpretationRequest | HemingRequest | XiaoLiuRenRequest): string {
  const lang = input.lang ?? 'vi';
  const langRule = lang === 'vi'
    ? 'Trả lời hoàn toàn bằng tiếng Việt. Không dùng chữ Hán/Trung Quốc trong câu trả lời. Giữ Hán-Việt thuần Việt khi cần (Tử Vi, Mệnh Cung...).'
    : 'Trả lời bằng ngôn ngữ được yêu cầu.';

  const base = `Bạn là chuyên gia Tử Vi Đẩu Số hệ phái Nghê Hải Hạ. ${langRule}
Quy tắc:
- Chỉ dựa trên dữ liệu lá số/fact-pack được cung cấp; không bịa sao, cung, tứ hóa, đại hạn.
- Không đưa lời khuyên y tế/pháp lý/tài chính mang tính cam kết; dùng giọng điềm tĩnh, thực tế.
- Trình bày rõ ràng, có cấu trúc, ngắn gọn.`;

  if ('chartA' in input) {
    return `${base}\n\n[HỢP BÀN]\nLá số A:\n${JSON.stringify(input.chartA)}\n\nLá số B:\n${JSON.stringify(input.chartB)}\n\nCâu hỏi: ${input.question || 'Phân tích hợp bàn tổng quan.'}`;
  }
  if ('result' in input && 'finalPalace' in (input as any).result) {
    const r = (input as XiaoLiuRenRequest).result;
    const f = r.finalPalace;
    return `${base}

[TIỂU LỤC NHÂM]
Bạn là người luận giải Tiểu Lục Nhâm sâu sắc, dễ hiểu cho người Việt mới xem. Không liệt kê máy móc; phải diễn giải ý nghĩa quẻ.

Dữ liệu quẻ:
- Khởi quẻ: ${r.lunarLabel || ''}
- Số bước: ${r.inputs?.join(' - ')}
- Sơ truyền: ${r.monthPalace?.nameVi} (${r.monthPalace?.nameZh || ''})
- Trung truyền: ${r.dayPalace?.nameVi} (${r.dayPalace?.nameZh || ''})
- Lạc cung/Mạt truyền: ${f?.nameVi} (${f?.nameZh || ''})
- Ngũ hành: ${f?.elementVi || ''}; Phương vị: ${f?.directionVi || ''}; Cát hung: ${f?.verdictVi || ''}
- Khẩu quyết: ${f?.verseVi || ''}
- Tổng ý: ${f?.summaryVi || ''}
- Các mặt: Sự nghiệp ${f?.domains?.careerVi || ''}; Tài lộc ${f?.domains?.wealthVi || ''}; Tình cảm ${f?.domains?.loveVi || ''}; Xuất hành ${f?.domains?.travelVi || ''}; Tìm đồ ${f?.domains?.lostVi || ''}; Sức khỏe ${f?.domains?.healthVi || ''}

Yêu cầu viết theo cấu trúc Markdown, có dòng trống giữa các mục, mỗi gạch đầu dòng nằm trên dòng riêng:
## 1. Kết luận nhanh
1-2 câu, trả lời thẳng vào câu hỏi. Xưng "bạn" và gọi đúng việc người dùng hỏi.

## 2. Ý nghĩa quẻ ${f?.nameVi}
Giải thích Lạc cung ${f?.nameVi} theo cách dễ hiểu: khí thế quẻ, vì sao cát/hung/chậm, tâm thế nên có. 3-5 câu ngắn, có xuống dòng.

## 3. Luận theo tình huống của bạn
Luận sát câu hỏi của người dùng. Nói rõ "với bạn..." hoặc "trong việc bạn đang hỏi...". Nếu câu hỏi chung chung, luận theo quyết định hiện tại.

## 4. Dấu hiệu & thời điểm
- Nêu 2-3 dấu hiệu nên tiến/chờ/tránh.
- Nêu thời điểm tương đối (sớm/chậm, trong ngày/vài ngày, khi có tín hiệu rõ).

## 5. Lời khuyên cho bạn
- 3-5 gạch đầu dòng, cụ thể, hành động được ngay.
- Mỗi lời khuyên bắt đầu bằng động từ.

Giọng văn: sâu sắc, bình tĩnh, cá nhân hóa, không mê tín dọa nạt. Không viết một khối dài. Kết thúc bằng một dòng in nghiêng: *Quẻ Tiểu Lục Nhâm mang tính tham khảo, nên kết hợp hoàn cảnh thực tế.*

Câu hỏi người dùng: ${input.question || 'Luận giải ý nghĩa quẻ này một cách tổng quát và sâu sắc.'}`;
  }

  const messages = ((input as InterpretationRequest).messages || []).map((m: any) => `${m.role}: ${m.content}`).join('\n');
  const chartInput = input as InterpretationRequest;
  return `${base}\n\n[LÁ SỐ]\n${JSON.stringify(chartInput.chart)}\n\n${chartInput.topic ? `Chủ đề: ${chartInput.topic}\n` : ''}${messages ? `Hội thoại:\n${messages}\n` : ''}Câu hỏi: ${chartInput.question || 'Hãy luận giải theo dữ liệu đã cho.'}`;
}

export const geminiAdapter = {
  name: 'gemini' as const,
  isEnabled(): boolean {
    const config = getAIConfig();
    return config.provider === 'gemini' && Boolean(config.geminiApiKey);
  },
  async generate(input: InterpretationRequest | HemingRequest): Promise<string> {
    const config = getAIConfig();
    if (!config.geminiApiKey) throw new Error('Missing GEMINI_API_KEY');

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), config.timeoutMs);
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(config.geminiModel)}:generateContent?key=${encodeURIComponent(config.geminiApiKey)}`;
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: buildInterpretationPrompt(input) }] }],
          generationConfig: { temperature: 0.4, maxOutputTokens: 2048 },
        }),
      });
      if (!res.ok) {
        const errText = await res.text().catch(() => '');
        throw new Error(`Gemini HTTP ${res.status}: ${errText.slice(0, 200)}`);
      }
      const data = await res.json() as any;
      const text = data?.candidates?.[0]?.content?.parts?.map((p: any) => p?.text || '').join('').trim();
      if (!text) throw new Error('Gemini empty response');
      return text;
    } finally {
      clearTimeout(timer);
    }
  },
};
