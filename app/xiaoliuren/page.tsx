'use client';

import { useState, useEffect, useRef } from 'react';
import SiteHeader from '@/components/SiteHeader';
import { useAppPreferences } from '@/components/AppPreferencesProvider';
import {
  XIAOLIUREN_PALACES,
  calculateXiaoLiuRen,
  getCurrentLunarXiaoLiuRenInput,
  type XiaoLiuRenResult,
} from '@/lib/ziwei/xiaoliuren';
import { RefreshCw, Compass, Hash, Clock, Sparkles, Loader2 } from 'lucide-react';

type DivinationMode = 'now' | 'numbers';

// Traditional 6-palace visual arrangement on hand (2 rows × 3 columns)
// Top row: Lưu Liên (1), Tốc Hỷ (2), Xích Khẩu (3)
// Bottom row: Đại An (0), Không Vong (5), Tiểu Cát (4)
const GRID_ORDER = [1, 2, 3, 0, 5, 4];

function renderInline(text: string) {
  const parts = text.split(/\*\*(.+?)\*\*/g);
  return parts.map((p, j) => j % 2 === 1 ? <strong key={j} style={{ color: 'var(--tx-0)', fontWeight: 600 }}>{p}</strong> : p);
}

function AiMarkdown({ text }: { text: string }) {
  const lines = text.split('\n');
  return (
    <div className="space-y-1">
      {lines.map((line, i) => {
        const h = line.match(/^#{1,3}\s+(.*)/);
        if (h) return <div key={i} className="pt-4 first:pt-0 pb-1 text-[13.5px] font-semibold" style={{ color: 'var(--tx-0)' }}>{renderInline(h[1])}</div>;
        const b = line.match(/^[-*]\s+(.*)/);
        if (b) return (
          <div key={i} className="flex gap-2 text-[13px] leading-6" style={{ color: 'var(--tx-1)' }}>
            <span style={{ color: 'var(--tx-3)', flex: '0 0 auto' }}>•</span>
            <span>{renderInline(b[1])}</span>
          </div>
        );
        if (!line.trim()) return <div key={i} className="h-2" />;
        return <p key={i} className="text-[13px] leading-6 m-0" style={{ color: 'var(--tx-1)' }}>{renderInline(line)}</p>;
      })}
    </div>
  );
}

function PalmDiagram() {
  const pts = [
    { n: 1, name: 'Đại An', x: 122, y: 205, tone: 'good' },
    { n: 2, name: 'Lưu Liên', x: 122, y: 95, tone: 'warn' },
    { n: 3, name: 'Tốc Hỷ', x: 210, y: 72, tone: 'good' },
    { n: 4, name: 'Xích Khẩu', x: 298, y: 95, tone: 'warn' },
    { n: 5, name: 'Tiểu Cát', x: 298, y: 205, tone: 'good' },
    { n: 6, name: 'Không Vong', x: 210, y: 228, tone: 'bad' },
  ];
  const color = (tone: string) => tone === 'good' ? 'var(--ok, #4caf7d)' : tone === 'bad' ? 'var(--ji, #d46a6a)' : 'var(--warn, #d4a24e)';
  return (
    <div className="rounded-lg p-3 sm:p-4" style={{ background: 'var(--bg-1)', border: '1px solid var(--bdr)' }}>
      <div className="text-[12px] font-medium mb-2" style={{ color: 'var(--tx-0)' }}>Minh họa bấm 6 cung trên lòng bàn tay trái</div>
      <svg viewBox="0 0 420 300" className="w-full h-auto" role="img" aria-label="Sơ đồ 6 cung Tiểu Lục Nhâm trên lòng bàn tay trái">
        <defs>
          <filter id="palmShadow" x="-10%" y="-10%" width="120%" height="130%">
            <feDropShadow dx="0" dy="4" stdDeviation="6" floodColor="#000" floodOpacity="0.08" />
          </filter>
        </defs>
        <g filter="url(#palmShadow)">
          <path d="M95 88 C95 63 110 48 128 48 C142 48 150 58 154 72 L160 52 C165 35 178 28 192 28 C208 28 218 40 220 58 L224 42 C229 26 242 20 256 22 C272 24 281 38 282 56 L286 64 C291 52 302 46 314 48 C330 51 338 68 336 90 L332 150 C330 170 326 188 320 204 C312 226 300 244 284 258 C266 274 242 282 214 282 C184 282 158 273 140 256 C120 238 108 214 102 186 C97 164 95 138 95 118 Z" fill="var(--bg-card)" stroke="var(--bdr-med, var(--bdr))" strokeWidth="2" />
          <path d="M112 248 C98 252 84 266 82 282 C94 290 110 286 122 276" fill="var(--bg-card)" stroke="var(--bdr-med, var(--bdr))" strokeWidth="2" />
        </g>
        <path d="M122 205 L122 95 L210 72 L298 95 L298 205 L210 228 Z" fill="none" stroke="var(--ac, #b08d57)" strokeOpacity="0.25" strokeWidth="2" strokeDasharray="5 5" />
        {pts.map((p) => (
          <g key={p.n}>
            <circle cx={p.x} cy={p.y} r="24" fill="var(--bg-card)" stroke={color(p.tone)} strokeWidth="2.5" />
            <text x={p.x} y={p.y - 2} textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--tx-0)">{p.n}</text>
            <text x={p.x} y={p.y + 12} textAnchor="middle" fontSize="8.5" fill="var(--tx-2)">{p.name}</text>
          </g>
        ))}
        <text x="122" y="48" textAnchor="middle" fontSize="10" fill="var(--tx-3)">Ngón trỏ</text>
        <text x="210" y="22" textAnchor="middle" fontSize="10" fill="var(--tx-3)">Ngón giữa</text>
        <text x="298" y="42" textAnchor="middle" fontSize="10" fill="var(--tx-3)">Ngón áp út</text>
        <text x="210" y="292" textAnchor="middle" fontSize="9.5" fill="var(--tx-3)">Bấm theo vòng: 1→2→3→4→5→6→1...</text>
      </svg>
      <div className="mt-2 grid grid-cols-3 gap-2 text-[11px]" style={{ color: 'var(--tx-2)' }}>
        <div><span style={{ color: 'var(--ok, #4caf7d)' }}>●</span> Cát/thuận</div>
        <div><span style={{ color: 'var(--warn, #d4a24e)' }}>●</span> Chậm/lưu ý</div>
        <div><span style={{ color: 'var(--ji, #d46a6a)' }}>●</span> Hụt/chưa chín</div>
      </div>
    </div>
  );
}

export default function XiaoLiuRenPage() {
  const { lang, t } = useAppPreferences();
  const [mode, setMode] = useState<DivinationMode>('now');
  const [question, setQuestion] = useState('');
  const [num1, setNum1] = useState('3');
  const [num2, setNum2] = useState('7');
  const [num3, setNum3] = useState('9');
  const [result, setResult] = useState<XiaoLiuRenResult | null>(null);
  const [nowInput, setNowInput] = useState(() => getCurrentLunarXiaoLiuRenInput(new Date()));
  const [castId, setCastId] = useState(0);
  const [justCast, setJustCast] = useState(false);
  const resultRef = useRef<HTMLDivElement>(null);
  const [aiText, setAiText] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');

  const refreshNow = () => {
    const cur = getCurrentLunarXiaoLiuRenInput(new Date());
    setNowInput(cur);
    return cur;
  };

  const markCast = () => {
    setCastId((c) => c + 1);
    setJustCast(true);
    setTimeout(() => setJustCast(false), 1800);
    setTimeout(() => resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 50);
  };

  const castByNow = (input = nowInput) => {
    const cur = input;
    setAiText(''); setAiError('');
    setResult(calculateXiaoLiuRen(cur.lunarMonth, cur.lunarDay, cur.shichenNum, lang === 'vi' ? cur.labelVi : cur.labelZh));
    markCast();
  };

  useEffect(() => {
    const cur = getCurrentLunarXiaoLiuRenInput(new Date());
    setNowInput(cur);
    castByNow(cur);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const castByNumbers = () => {
    const a = parseInt(num1, 10) || 1;
    const b = parseInt(num2, 10) || 1;
    const c = parseInt(num3, 10) || 1;
    setAiText(''); setAiError(''); setResult(calculateXiaoLiuRen(a,b,c,t(`Báo số: ${a} · ${b} · ${c}`, `Báo số: ${a} · ${b} · ${c}`)));
    markCast();
  };

  const castRandomNumbers = () => {
    const r = () => Math.floor(Math.random() * 99) + 1;
    const a = r();
    const b = r();
    const c = r();
    setNum1(String(a));
    setNum2(String(b));
    setNum3(String(c));
    setAiText(''); setAiError(''); setResult(calculateXiaoLiuRen(a,b,c,t(`Ngẫu số: ${a} · ${b} · ${c}`, `Ngẫu số: ${a} · ${b} · ${c}`)));
    markCast();
  };

  const analyzeWithAI = async () => {
    if (!result || aiLoading) return;
    setAiLoading(true); setAiError(''); setAiText('');
    try {
      const res = await fetch('/api/xiaoliuren', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ result, question, lang }),
      });
      if (!res.ok) {
        let detail = 'Không thể kết nối AI';
        try { const j = await res.json(); detail = j?.detail || j?.error || detail; } catch {}
        throw new Error(detail);
      }
      if (!res.body) throw new Error('Không có dữ liệu phản hồi');
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n\n');
        buffer = lines.pop() || '';
        for (const line of lines) {
          if (!line.startsWith('data: ')) continue;
          const data = line.slice(6);
          if (data === '[DONE]') continue;
          try { const json = JSON.parse(data); const delta = json?.delta?.text; if (delta) setAiText(prev => prev + delta); } catch {}
        }
      }
    } catch (e: any) {
      setAiError(e?.message || 'Lỗi luận giải AI');
    } finally { setAiLoading(false); }
  };

  const final = result?.finalPalace;
  const verdictColor =
    final?.level === 'good'
      ? 'var(--lu)'
      : final?.level === 'caution'
      ? 'var(--ji)'
      : 'var(--ac)';

  return (
    <div className="min-h-screen flex flex-col" style={{ background: 'var(--bg-0)' }}>
      <SiteHeader />

      <main className="flex-1 mx-auto w-full max-w-[1120px] px-6 py-10 md:py-14">
        {/* Editorial Header */}
        <div className="mb-10 pb-6" style={{ borderBottom: '1px solid var(--bdr)' }}>
          <p className="text-[12px] tracking-[0.18em] mb-2" style={{ color: 'var(--tx-3)' }}>
            03 · {t('CHƯỞNG TRUNG LỤC THẦN · CHIÊM ĐOÁN TỨC THỜI', 'CHƯỞNG TRUNG LỤC THẦN · CHIÊM ĐOÁN TỨC THỜI')}
          </p>
          <h1 className="font-editorial text-[28px] md:text-[34px] font-semibold tracking-tight" style={{ color: 'var(--tx-0)' }}>
            {t('Tiểu Lục Nhâm', 'Tiểu Lục Nhâm')}
          </h1>
          <p className="mt-2 text-[13.5px] max-w-2xl" style={{ color: 'var(--tx-2)' }}>
            {t(
              'Phương pháp chiêm nghiệm nhanh theo 6 cung: Đại An, Lưu Liên, Tốc Hỷ, Xích Khẩu, Tiểu Cát, Không Vong. Có thể khởi quẻ theo giờ Âm lịch hiện tại hoặc 3 con số bạn chọn.',
              'Phương pháp chiêm nghiệm nhanh theo 6 cung: Đại An, Lưu Liên, Tốc Hỷ, Xích Khẩu, Tiểu Cát, Không Vong. Có thể khởi quẻ theo giờ Âm lịch hiện tại hoặc 3 con số bạn chọn.',
            )}
          </p>
          <details className="mt-4 rounded-lg" style={{ background: 'var(--bg-card)', border: '1px solid var(--bdr)', color: 'var(--tx-2)' }}>
            <summary className="cursor-pointer list-none px-4 py-3 text-[12.5px] font-medium flex items-center justify-between" style={{ color: 'var(--tx-0)' }}>
              <span>Hướng dẫn Tiểu Lục Nhâm: lịch sử, cách bấm trên tay, cách dùng</span>
              <span className="text-[11px]" style={{ color: 'var(--tx-3)' }}>Mở để xem chi tiết</span>
            </summary>
            <div className="px-4 pb-4 text-[12.5px] leading-6 space-y-4">
              <div>
                <div className="font-semibold mb-1" style={{ color: 'var(--tx-0)' }}>Tiểu Lục Nhâm là gì?</div>
                <p>Tiểu Lục Nhâm là phương pháp chiêm nghiệm nhanh trong dân gian Đông Á, thường dùng để xem xu hướng tức thời của một việc: hỏi chuyện, ký kết, gặp gỡ, đi lại, tìm đồ, sức khỏe... Điểm mạnh của nó là <b>nhanh, gọn, dễ dùng</b>, phù hợp khi bạn cần một góc nhìn tham khảo ngay lúc đặt câu hỏi.</p>
              </div>
              <div>
                <div className="font-semibold mb-1" style={{ color: 'var(--tx-0)' }}>Nguồn gốc & vì sao dùng cách này?</div>
                <p>Trong truyền thống, Tiểu Lục Nhâm thường được nhắc cùng các pháp môn bói toán nhanh và gắn với tên tuổi <b>Gia Cát Khổng Minh</b> trong dân gian; một số tài liệu cũng liên hệ với các phép độn toán cổ như Lục Nhâm/Độn Lục Nhâm. Dù nguồn gốc lịch sử có nhiều lớp truyền thừa, giá trị thực dụng của nó nằm ở chỗ: lấy <b>thời điểm</b> hoặc <b>con số ngẫu nhiên</b> tại lúc hỏi để phản chiếu trạng thái của việc đang quan tâm.</p>
                <p className="mt-1">Vì vậy, Tiểu Lục Nhâm phù hợp cho câu hỏi cụ thể, ngắn hạn, cần định hướng nhanh; không nên dùng như một phán quyết tuyệt đối cho quyết định lớn.</p>
              </div>
              <div>
                <div className="font-semibold mb-1" style={{ color: 'var(--tx-0)' }}>6 cung trên lòng bàn tay</div>
                <p>Người xưa thường bấm trên <b>bàn tay trái</b>, dùng ngón trỏ tay phải điểm lần lượt qua 6 vị trí cố định. Sơ đồ dưới đây giúp bạn hình dung đường bấm:</p>
                <div className="mt-3"><PalmDiagram /></div>
                <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {[
                    ['1. Đại An', 'Ngón trỏ - đốt dưới/gốc ngón. Ý: ổn, bình an, chậm mà chắc.'],
                    ['2. Lưu Liên', 'Ngón trỏ - đốt trên/đầu ngón. Ý: chậm, vướng, dây dưa.'],
                    ['3. Tốc Hỷ', 'Ngón giữa - đầu ngón. Ý: nhanh, tin vui, có phản hồi.'],
                    ['4. Xích Khẩu', 'Ngón áp út - đầu ngón. Ý: khẩu thiệt, tranh cãi, va chạm.'],
                    ['5. Tiểu Cát', 'Ngón áp út - đốt dưới. Ý: tốt nhỏ, thuận lợi, có duyên trợ.'],
                    ['6. Không Vong', 'Ngón giữa - đốt dưới/gốc ngón. Ý: rỗng, hụt, chưa chín, nên chờ.'],
                  ].map(([title, desc]) => (
                    <div key={title} className="rounded-md px-3 py-2" style={{ background: 'var(--bg-1)', border: '1px solid var(--bdr)' }}>
                      <div className="font-medium" style={{ color: 'var(--tx-0)' }}>{title}</div>
                      <div style={{ color: 'var(--tx-2)' }}>{desc}</div>
                    </div>
                  ))}
                </div>
                <p className="mt-2 text-[12px]" style={{ color: 'var(--tx-3)' }}>Mẹo nhớ: bấm theo vòng quanh 3 ngón (trỏ, giữa, áp út), tạo thành đường khép kín 6 điểm trên lòng bàn tay trái.</p>
              </div>
              <div>
                <div className="font-semibold mb-1" style={{ color: 'var(--tx-0)' }}>Cách bấm truyền thống (Tháng - Ngày - Giờ)</div>
                <div>1. <b>Khởi từ Đại An</b> là tháng Giêng âm lịch. Đếm xuôi theo tháng âm lịch đến tháng bạn hỏi.</div>
                <div>2. <b>Từ cung tháng</b>, đếm tiếp mồng 1, mồng 2... đến ngày âm lịch hỏi.</div>
                <div>3. <b>Từ cung ngày</b>, đếm tiếp giờ Tý, Sửu, Dần... đến giờ hỏi. Cung dừng lại là <b>lạc cung/Mạt truyền</b> - kết quả chính.</div>
                <p className="mt-1">Ví dụ: tháng 12, ngày 14, giờ Tỵ - bạn đếm tháng đến cung rơi tháng 12, rồi đếm ngày đến 14, rồi đếm giờ đến Tỵ; nơi dừng cuối là quẻ cần xem.</p>
              </div>
              <div>
                <div className="font-semibold mb-1" style={{ color: 'var(--tx-0)' }}>Cách dùng trên NVN</div>
                <div>1. Chọn <b>Giờ Âm lịch hiện tại</b> để xem xu hướng tức thời, hoặc <b>Báo 3 con số</b> khi bạn có câu hỏi cụ thể (số đầu = tháng/bước 1, số hai = ngày/bước 2, số ba = giờ/bước 3).</div>
                <div>2. Nhập câu hỏi ngắn, rõ ngữ cảnh: “Hôm nay tôi có nên ký hợp đồng A không?” tốt hơn “Tôi có nên ký không?”.</div>
                <div>3. Bấm <b>Luận giải AI</b> để nhận diễn giải theo quẻ: kết luận nhanh, ý nghĩa lạc cung, luận theo tình huống, dấu hiệu/thời điểm, lời khuyên thực tế.</div>
              </div>
              <div className="rounded-md px-3 py-2 text-[12px]" style={{ background: 'var(--bg-1)', border: '1px solid var(--bdr)', color: 'var(--tx-3)' }}>
                Lưu ý: Tiểu Lục Nhâm là công cụ tham khảo nhanh, mang tính định hướng. Với việc lớn (y tế, pháp lý, tài chính, hợp đồng giá trị cao), hãy dùng kết quả như một góc nhìn bổ sung và kiểm tra bằng thông tin thực tế/chuyên gia.
              </div>
            </div>
          </details>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[400px_minmax(0,1fr)] gap-8 items-start">
          {/* Left Controls */}
          <div className="rounded-xl p-6 space-y-5" style={{ background: 'var(--bg-card)', border: '1px solid var(--bdr-med)' }}>
            {/* Mode Switch */}
            <div className="grid grid-cols-2 gap-1 p-1 rounded-lg" style={{ background: 'var(--bg-1)' }}>
              <button
                type="button"
                onClick={() => { setMode('now'); const cur = refreshNow(); castByNow(cur); }}
                className="flex items-center justify-center gap-1.5 rounded-md py-2 text-[12.5px] font-medium transition-colors"
                style={{
                  background: mode === 'now' ? 'var(--bg-card)' : 'transparent',
                  color: mode === 'now' ? 'var(--tx-0)' : 'var(--tx-3)',
                  boxShadow: mode === 'now' ? 'var(--sh-xs)' : 'none',
                }}
              >
                <Clock size={13} />
                <span>{t('Theo thời điểm', 'Theo thời điểm')}</span>
              </button>
              <button
                type="button"
                onClick={() => setMode('numbers')}
                className="flex items-center justify-center gap-1.5 rounded-md py-2 text-[12.5px] font-medium transition-colors"
                style={{
                  background: mode === 'numbers' ? 'var(--bg-card)' : 'transparent',
                  color: mode === 'numbers' ? 'var(--tx-0)' : 'var(--tx-3)',
                  boxShadow: mode === 'numbers' ? 'var(--sh-xs)' : 'none',
                }}
              >
                <Hash size={13} />
                <span>{t('Báo 3 con số', 'Báo 3 con số')}</span>
              </button>
            </div>

            {/* Optional Question */}
            <div>
              <label className="block text-[12px] font-medium mb-1.5" style={{ color: 'var(--tx-2)' }}>
                {t('Việc cần hỏi (tuỳ chọn)', 'Việc cần hỏi (tuỳ chọn)')}
              </label>
              <input
                type="text"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder={t('Vd: Buổi đàm phán hôm nay có thuận không?', 'Vd: Buổi đàm phán hôm nay có thuận không?')}
                className="input-base text-[13px]"
              />
            </div>

            {mode === 'now' ? (
              <div className="space-y-4">
                <div className="pt-1">
                  <div className="text-[11px] mb-1" style={{ color: 'var(--tx-3)' }}>{t('Thời điểm gieo quẻ hiện tại', 'Thời điểm gieo quẻ hiện tại')}</div>
                  <div className="font-editorial text-[24px] leading-tight font-semibold" style={{ color: 'var(--tx-0)' }}>{nowInput.solarDateTime}</div>
                  <div className="mt-1 text-[12.5px]" style={{ color: 'var(--tx-2)' }}>Âm lịch tháng {nowInput.lunarMonth} ngày {nowInput.lunarDay} giờ {['Tý','Sửu','Dần','Mão','Thìn','Tỵ','Ngọ','Mùi','Thân','Dậu','Tuất','Hợi'][nowInput.shichenNum-1]}</div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button type="button" onClick={() => { refreshNow(); }} className="btn-ghost py-2.5">
                    <RefreshCw size={14} />
                    <span>{t('Cập nhật giờ', 'Cập nhật giờ')}</span>
                  </button>
                  <button type="button" onClick={() => { const cur = refreshNow(); castByNow(cur); }} className="btn-primary py-2.5">
                    <Compass size={14} />
                    <span>{t('Gieo quẻ', 'Gieo quẻ')}</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="grid grid-cols-3 gap-2.5">
                  {[
                    { label: t('Số 1 (Sơ)', 'Số 1 (Sơ)'), val: num1, set: setNum1 },
                    { label: t('Số 2 (Trung)', 'Số 2 (Trung)'), val: num2, set: setNum2 },
                    { label: t('Số 3 (Mạt)', 'Số 3 (Mạt)'), val: num3, set: setNum3 },
                  ].map((item, idx) => (
                    <div key={idx}>
                      <label className="block text-[11px] mb-1" style={{ color: 'var(--tx-3)' }}>
                        {item.label}
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={999}
                        value={item.val}
                        onChange={(e) => item.set(e.target.value)}
                        className="input-base text-center font-mono-tabular"
                      />
                    </div>
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button type="button" onClick={castByNumbers} className="btn-primary py-2.5">
                    <Compass size={14} />
                    <span>{t('Gieo quẻ', 'Gieo quẻ')}</span>
                  </button>
                  <button type="button" onClick={castRandomNumbers} className="btn-ghost py-2.5">
                    <RefreshCw size={13} />
                    <span>{t('Ngẫu nhiên', 'Ngẫu nhiên')}</span>
                  </button>
                </div>
              </div>
            )}

            {/* Step Path Breakdown */}
            {result && (
              <div key={castId} className="pt-4" style={{ borderTop: '1px solid var(--bdr)' }}>
                <div className="flex items-center justify-between mb-2.5">
                  <div className="text-[11px]" style={{ color: 'var(--tx-3)' }}>
                    {t('Lộ trình bấm cung (Tháng → Ngày → Giờ)', 'Lộ trình bấm cung (Tháng → Ngày → Giờ)')}
                  </div>
                  <div className="text-[11px]" style={{ color: 'var(--ac)' }}>{t('Đã gieo quẻ', 'Đã gieo quẻ')}</div>
                </div>
                <div className="grid grid-cols-3 gap-2 text-center">
                  {[
                    { step: t('Bước 1', 'Bước 1'), n: result.inputs[0], p: result.monthPalace },
                    { step: t('Bước 2', 'Bước 2'), n: result.inputs[1], p: result.dayPalace },
                    { step: t('Kết quả', 'Kết quả'), n: result.inputs[2], p: result.finalPalace, active: true },
                  ].map((s, idx) => (
                    <div
                      key={idx}
                      className="rounded-lg p-2.5"
                      style={{
                        background: s.active ? 'var(--ac-bg)' : 'var(--bg-1)',
                        border: `1px solid ${s.active ? 'var(--ac-bdr)' : 'var(--bdr)'}`,
                      }}
                    >
                      <div className="text-[10.5px]" style={{ color: 'var(--tx-3)' }}>
                        {s.step} ({s.n})
                      </div>
                      <div
                        className="font-editorial text-[14px] font-semibold mt-0.5"
                        style={{ color: s.active ? 'var(--ac)' : 'var(--tx-0)' }}
                      >
                        {lang === 'vi' ? s.p.nameVi : s.p.nameZh}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Result Stage: 6-Palace Hand Diagram + Full Reading */}
          <div className="space-y-6">
            {justCast && (
              <div className="text-[12px] px-3 py-2 rounded-md" style={{ background: 'var(--ac-bg)', color: 'var(--ac)', border: '1px solid var(--ac-bdr)' }}>
                Đã gieo quẻ — xem kết quả bên dưới.
              </div>
            )}
            {/* 6-Palace Palm Grid */}
            <div ref={resultRef} className="rounded-xl p-6" style={{ background: 'var(--bg-card)', border: '1px solid var(--bdr-med)' }}>
              <div className="flex items-center justify-between mb-4">
                <span className="text-[12px] font-medium" style={{ color: 'var(--tx-2)' }}>
                  {t('Đồ hình 6 cung trên lòng bàn tay', 'Đồ hình 6 cung trên lòng bàn tay')}
                </span>
                <span className="text-[11.5px]" style={{ color: 'var(--tx-3)' }}>
                  {t('Nhấp từng cung để tra ý nghĩa', 'Nhấp từng cung để tra ý nghĩa')}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-3">
                {GRID_ORDER.map((palaceIdx) => {
                  const p = XIAOLIUREN_PALACES[palaceIdx];
                  const isFinal = result?.hourStep === palaceIdx;
                  const isMonth = result?.monthStep === palaceIdx;
                  const isDay = result?.dayStep === palaceIdx;

                  return (
                    <button
                      key={p.index}
                      type="button"
                      onClick={() =>
                        setResult({
                          monthStep: palaceIdx,
                          dayStep: palaceIdx,
                          hourStep: palaceIdx,
                          monthPalace: p,
                          dayPalace: p,
                          finalPalace: p,
                          inputs: [palaceIdx + 1, 1, 1],
                          lunarLabel: t(`Tra cứu trực tiếp cung ${p.nameVi}`, `Tra cứu trực tiếp cung ${p.nameVi}`),
                        })
                      }
                      className="rounded-xl p-4 text-left transition-all duration-150"
                      style={{
                        background: isFinal ? 'var(--ac-bg)' : 'var(--bg-1)',
                        border: `1.5px solid ${isFinal ? 'var(--ac)' : 'var(--bdr)'}`,
                      }}
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="font-editorial text-[18px] font-semibold" style={{ color: isFinal ? 'var(--ac)' : 'var(--tx-0)' }}>
                          {p.nameZh}
                        </span>
                        <span className="text-[11px]" style={{ color: 'var(--tx-3)' }}>
                          {lang === 'vi' ? p.elementVi : p.elementZh}
                        </span>
                      </div>
                      <div className="text-[12.5px] font-medium mt-0.5" style={{ color: 'var(--tx-1)' }}>
                        {p.nameVi}
                      </div>
                      <div className="mt-2 flex flex-wrap items-center gap-x-2 text-[10.5px]" style={{ color: 'var(--tx-3)' }}>
                        {isMonth && <span>{t('Sơ', 'Sơ')}</span>}
                        {isDay && <span>{t('Trung', 'Trung')}</span>}
                        {isFinal && (
                          <span className="font-semibold" style={{ color: 'var(--ac)' }}>
                            {t('Lạc cung', 'Lạc cung')}
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Detailed Interpretation */}
            {final && (
              <div className="rounded-xl p-6 md:p-8 space-y-6" style={{ background: 'var(--bg-card)', border: '1px solid var(--bdr-med)' }}>
                <div className="flex flex-wrap items-baseline justify-between gap-4 pb-5" style={{ borderBottom: '1px solid var(--bdr)' }}>
                  <div>
                    <div className="text-[12px] mb-1" style={{ color: 'var(--tx-3)' }}>
                      {question ? `${t('Câu hỏi', 'Câu hỏi')}：${question}` : result?.lunarLabel}
                    </div>
                    <h2 className="font-editorial text-[26px] font-semibold" style={{ color: 'var(--tx-0)' }}>
                      {final.nameVi} · {final.nameZh}
                    </h2>
                  </div>
                  <div className="text-right">
                    <div className="text-[13.5px] font-semibold" style={{ color: verdictColor }}>
                      {lang === 'vi' ? final.verdictVi : final.verdictZh}
                    </div>
                    <div className="text-[12px] mt-0.5" style={{ color: 'var(--tx-3)' }}>
                      {t('Ngũ hành', 'Ngũ hành')}: {lang === 'vi' ? final.elementVi : final.elementZh} · {t('Phương vị', 'Phương vị')}: {lang === 'vi' ? final.directionVi : final.directionZh}
                    </div>
                  </div>
                </div>

                {/* Traditional Verse */}
                <div className="rounded-lg p-4" style={{ background: 'var(--bg-1)', border: '1px solid var(--bdr)' }}>
                  <div className="text-[11px] mb-1.5" style={{ color: 'var(--tx-3)' }}>
                    {t('Khẩu quyết cổ truyền', 'Khẩu quyết cổ truyền')}
                  </div>
                  <p className="font-editorial text-[14.5px] leading-relaxed" style={{ color: 'var(--tx-0)' }}>
                    {final.verseZh}
                  </p>
                  {lang === 'vi' && (
                    <p className="text-[13px] leading-relaxed mt-2" style={{ color: 'var(--tx-2)' }}>
                      {final.verseVi}
                    </p>
                  )}
                </div>

                <p className="text-[14px] leading-relaxed" style={{ color: 'var(--tx-1)' }}>
                  {lang === 'vi' ? final.summaryVi : final.summaryZh}
                </p>

                <div className="rounded-lg p-4" style={{ background: 'var(--bg-1)', border: '1px solid var(--bdr)' }}>
                  <div className="flex items-center justify-between gap-3 mb-3">
                    <div>
                      <div className="text-[12px] font-semibold" style={{ color: 'var(--tx-0)' }}>Luận giải AI theo tình huống</div>
                      <div className="text-[11.5px]" style={{ color: 'var(--tx-3)' }}>Gemini tóm tắt quẻ + lời khuyên hành động theo câu hỏi của bạn. Có thể mất vài giây.</div>
                    </div>
                    <button type="button" onClick={analyzeWithAI} disabled={aiLoading} className="btn-primary py-2 px-3 text-[12px]">
                      {aiLoading ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
                      <span>{aiLoading ? 'Đang luận giải...' : 'Luận giải AI'}</span>
                    </button>
                  </div>
                  {aiError && <div className="text-[12px]" style={{ color: 'var(--ji)' }}>{aiError}</div>}
                  {aiText && (
                    <div className="rounded-lg px-4 py-3" style={{ background: 'var(--bg-0)', border: '1px solid var(--bdr)' }}>
                      <AiMarkdown text={aiText} />
                    </div>
                  )}
                  {!aiText && !aiError && !aiLoading && <div className="text-[12.5px]" style={{ color: 'var(--tx-3)' }}>Nhập câu hỏi (nếu có) rồi bấm "Luận giải AI" để nhận tổng kết phù hợp tình huống.</div>}
                </div>

                {/* AI interpretation is the primary detailed reading */}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
