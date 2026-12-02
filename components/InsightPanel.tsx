'use client';
import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { ZiweiChart, Palace } from '@/lib/ziwei/types';
import type { TimeView } from './TimeNav';
import { useAppPreferences } from './AppPreferencesProvider';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  hidden?: boolean; // don't show user bubble for auto/topic messages
}

interface SelectedSiHua {
  starName: string;
  siHua: string;
  view: TimeView;
}

interface InsightPanelProps {
  chart: ZiweiChart;
  selectedPalace?: Palace | null;
  selectedSiHua?: SelectedSiHua | null;
}

const TOPICS = [
  { key: 'overview',     label: 'Mệnh', labelVi: 'Mệnh' },
  { key: 'love',        label: 'Tình', labelVi: 'Tình' },
  { key: 'career',      label: 'Nghiệp', labelVi: 'Nghiệp' },
  { key: 'wealth',      label: 'Tài', labelVi: 'Tài' },
  { key: 'health',      label: 'Khỏe', labelVi: 'Khỏe' },
  { key: 'personality', label: 'Tính', labelVi: 'Tính' },
] as const;

const TOPIC_PROMPTS: Record<string, string> = {
  overview: `Hãy lập tổng quan mệnh cục theo cấu trúc sau:

**【Định tính mệnh cục】**
Một câu tóm tắt cách cục cốt lõi và khí chất mệnh chủ.

**【Luận giải chủ tinh】**
Đặc tính cốt lõi của chủ tinh Mệnh Cung, có thể dẫn quan điểm theo hệ thống Nghê Hải Hạ.

**【Tam Phương Tứ Chính】**
Phân tích liên động Tài - Quan - Di và cách cục tổng thể.

**【Đại Hạn hiện tại】**
Hướng vận hạn hiện tại và điểm cần chú ý nhất.

**【Ưu thế và lưu ý】**
Ưu thế bẩm sinh và rủi ro/bài học cần lưu ý.`,

  love: `Hãy phân tích sâu vận tình cảm hôn nhân theo cấu trúc sau:

**【Cách cục tình cảm】**
Một câu định tính cách cục tình cảm.

**【Phân tích Phu Thê Cung】**
Chủ tinh, tứ hóa tại Phu Thê Cung và luận giải theo hệ Nghê Hải Hạ.

**【Liên động tam phương】**
Ảnh hưởng từ các cung liên quan đến tình cảm.

**【Vận tình cảm Đại Hạn hiện tại】**
Xu hướng 10 năm hiện tại và các mốc quan trọng.

**【Gợi ý thực tế】**
Lời khuyên cụ thể, khả thi.`,

  career: `Hãy phân tích sâu vận sự nghiệp theo cấu trúc sau:

**【Cách cục sự nghiệp】**
Một câu định tính, phù hợp làm thuê hay tự lập.

**【Phân tích Quan Lộc Cung】**
Chủ tinh, tứ hóa tại Quan Lộc Cung và nhận định theo hệ Nghê Hải Hạ.

**【Liên động Tài Bạch Cung】**
Mối quan hệ tài - nghiệp, nguồn tài lộ.

**【Vận sự nghiệp Đại Hạn hiện tại】**
Xu hướng sự nghiệp 10 năm hiện tại.

**【Gợi ý thực tế】**
Hướng đi, ngành nghề và chiến lược phù hợp.`,

  wealth: `Hãy phân tích sâu vận tài theo cấu trúc sau:

**【Cách cục tài vận】**
Một câu định tính: chủ động tài hay thụ động tài.

**【Phân tích Tài Bạch Cung】**
Chủ tinh, tứ hóa, nguồn và dòng chảy tài chính.

**【Điền Trạch Cung (kho tài)】**
Khả năng tích lũy và vận bất động sản.

**【Vận tài Đại Hạn hiện tại】**
Xu hướng và điểm cần lưu ý.

**【Gợi ý quản lý tài chính】**
Lời khuyên cụ thể.`,

  health: `Hãy phân tích vận sức khỏe theo cấu trúc sau:

**【Chủ tinh Tật Ách Cung】**
Ý nghĩa sức khỏe của các sao tại Tật Ách Cung.

**【Rủi ro chính】**
Kết hợp lý luận Tử Ngọ Lưu Chú theo Nghê Hải Hạ, nêu bộ phận/cơ quan cần chú ý.

**【Xu hướng sức khỏe Đại Hạn】**
Xu hướng hiện tại và giai đoạn cần chú ý.

**【Gợi ý phòng ngừa】**
Lưu ý và hướng dưỡng sinh cụ thể.`,

  personality: `Hãy phân tích sâu đặc tính tính cách theo cấu trúc sau:

**【Tính cách từ Mệnh Cung】**
Đặc tính cốt lõi từ chủ tinh Mệnh Cung, có thể dẫn quan điểm Nghê Hải Hạ.

**【Tổng hợp Tam Phương】**
Ảnh hưởng từ Tài - Quan - Di lên tính cách tổng thể.

**【Mô thức quan hệ】**
Cách tương tác, xử thế với người khác.

**【Ưu thế và bài học cuộc đời】**
Thiên phú và bài học cần đối diện.`,
};

const PALACE_ROLES: Record<string, string> = {
  'Mệnh Cung': 'Bản ngã, tính cách, cách cục bẩm sinh',
  'Huynh Đệ Cung': 'Huynh đệ, đồng nghiệp, đối tác',
  'Phu Thê Cung': 'Tình cảm, hôn nhân',
  'Tử Nữ Cung': 'Tử tức, thuộc hạ, sáng tạo',
  'Tài Bạch Cung': 'Nguồn tài, cách kiếm tiền',
  'Tật Ách Cung': 'Sức khỏe, tai họa',
  'Thiên Di Cung': 'Cơ hội bên ngoài, quan hệ xã hội',
  'Nô Bộc Cung': 'Bạn bè, quý nhân, tiểu nhân',
  'Quan Lộc Cung': 'Sự nghiệp, địa vị xã hội',
  'Điền Trạch Cung': 'Bất động sản, môi trường gia đình',
  'Phúc Đức Cung': 'Tinh thần, phúc đức nội tâm',
  'Phụ Mẫu Cung': 'Cha mẹ, giấy tờ khế ước',
};

/** Render AI markdown: **【Title】** → gold header, **bold** → strong */
function AiContent({ text, streaming }: { text: string; streaming?: boolean }) {
  const lines = text.split('\n');
  return (
    <div className="space-y-0.5">
      {lines.map((line, i) => {
        const sectionMatch = line.match(/^\*\*【(.+?)】\*\*$/);
        if (sectionMatch) {
          return (
            <div key={i} className="pt-3 pb-0.5 first:pt-0">
              <span className="text-[11px] font-semibold tracking-wide" style={{ color: 'var(--t-gold)' }}>
                【{sectionMatch[1]}】
              </span>
            </div>
          );
        }
        if (line.trim() === '') return <div key={i} className="h-1" />;
        const parts = line.split(/\*\*(.+?)\*\*/);
        return (
          <div key={i} className="text-[11px] leading-relaxed" style={{ color: 'var(--t-text2)' }}>
            {parts.map((part, j) =>
              j % 2 === 0
                ? part
                : <strong key={j} className="font-medium" style={{ color: 'var(--t-text)' }}>{part}</strong>
            )}
          </div>
        );
      })}
      {streaming && (
        <span
          className="inline-block w-1.5 h-3 ml-0.5 animate-pulse rounded-sm align-middle"
          style={{ background: 'var(--t-gold)', opacity: 0.6 }}
        />
      )}
    </div>
  );
}

export default function InsightPanel({ chart, selectedPalace, selectedSiHua }: InsightPanelProps) {
  const { lang, t } = useAppPreferences();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [activeTopic, setActiveTopic] = useState<string>('overview');
  const messagesRef = useRef<Message[]>([]); // always-current copy for closures
  const loadingRef = useRef(false);
  const autoLoaded = useRef(false);
  const lastPalaceBranch = useRef<number | undefined>(undefined);
  const lastSiHuaKey = useRef<string | undefined>(undefined);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Keep refs in sync
  useEffect(() => { messagesRef.current = messages; }, [messages]);
  useEffect(() => { loadingRef.current = loading; }, [loading]);

  // Auto-scroll
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  // Auto-generate tổng quan mệnh cục on mount
  useEffect(() => {
    if (autoLoaded.current) return;
    autoLoaded.current = true;
    sendMessage(TOPIC_PROMPTS.overview, true);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Inject palace analysis when palace selected
  useEffect(() => {
    if (!selectedPalace || selectedPalace.branch === lastPalaceBranch.current) return;
    lastPalaceBranch.current = selectedPalace.branch;

    const majorStars = selectedPalace.stars.filter(s => s.type === 'major');
    const starDesc = majorStars.length > 0
      ? majorStars.map(s => `${s.name}${s.siHua ? ' hóa ' + s.siHua : ''}`).join('、')
      : 'Vô chính diệu (mượn đối cung)';
    const role = PALACE_ROLES[selectedPalace.name] || selectedPalace.name;

    const prompt = `Hãy phân tích trọng tâm 【${selectedPalace.name}】 (chủ quản: ${role}), chủ tinh tại cung là ${starDesc}, theo cấu trúc:

**【Định tính cung vị】**
Ý nghĩa của ${selectedPalace.name} trong mệnh bàn và nhận định tổng thể cấu hình sao này.

**【Luận giải chủ tinh】**
Luận giải theo hệ Nghê Hải Hạ cho chủ tinh tại cung này, có thể trích quan điểm cụ thể.

**【Liên động Tam Phương Tứ Chính】**
Ảnh hưởng từ các cung tam phương tứ chính.

**【Gợi ý thực tế】**
Lời khuyên cụ thể dựa trên cung này.`;

    sendMessage(prompt, true);
  }, [selectedPalace]); // eslint-disable-line react-hooks/exhaustive-deps

  // 
  useEffect(() => {
    if (!selectedSiHua) return;
    const key = `${selectedSiHua.starName}-${selectedSiHua.siHua}-${selectedSiHua.view}`;
    if (key === lastSiHuaKey.current) return;
    lastSiHuaKey.current = key;

    // 
    const palaceOfStar = chart.palaces.find(p =>
      p.stars.some(s => s.name === selectedSiHua.starName)
    );
    const palaceName = palaceOfStar?.name ?? 'cung chưa xác định';
    const viewLabel = selectedSiHua.view === 'daxian' ? 'Đại Hạn' : 'Lưu Niên';
    const siHuaVi: Record<string, string> = { 'Lộc': 'Lộc', 'Quyền': 'Quyền', 'Khoa': 'Khoa', 'Kỵ': 'Kỵ' };
    const siHuaText = siHuaVi[selectedSiHua.siHua] || selectedSiHua.siHua;

    const prompt = `Hãy phân tích ảnh hưởng phi hóa của 【${viewLabel} ${selectedSiHua.starName} hóa ${siHuaText}】 theo cấu trúc:

**【Ý nghĩa cơ bản của Hóa ${siHuaText}】**
Ý nghĩa cốt lõi của Hóa ${siHuaText} trong hệ Nghê Hải Hạ, và ý nghĩa đặc thù của ${selectedSiHua.starName} hóa ${siHuaText}.

**【Ảnh hưởng tại cung rơi】**
${selectedSiHua.starName} hóa ${siHuaText} rơi tại 【${palaceName}】, lĩnh vực cung này chịu ảnh hưởng gì, luận giải theo Nghê sư.

**【Đường phi hóa Tam Phương Tứ Chính】**
Liên động tới đối cung và hai cung tam hợp sau khi Hóa ${siHuaText} nhập ${palaceName}.

**【Ảnh hưởng vận hạn hiện tại】**
Trong chiều thời gian ${viewLabel}, Hóa ${siHuaText} này ảnh hưởng cụ thể ra sao đến vận mệnh gần đây.

**【Gợi ý thực tế】**
Khuyến nghị cụ thể, có thể hành động dựa trên tứ hóa này.`;

    sendMessage(prompt, true);
  }, [selectedSiHua]); // eslint-disable-line react-hooks/exhaustive-deps

  const streamResponse = async (apiMessages: { role: 'user' | 'assistant'; content: string }[]) => {
    try {
      const res = await fetch('/api/interpret', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chart, messages: apiMessages, lang }),
      });
      if (res.status === 404) throw new Error('api-missing');
      if (!res.ok) throw new Error('Yêu cầu thất bại');
      if (!res.body) throw new Error('Không có luồng phản hồi');

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let assistantText = '';
      let pendingLine = '';

      setMessages(prev => [...prev, { role: 'assistant', content: '' }]);

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        pendingLine += decoder.decode(value, { stream: true });
        const lines = pendingLine.split('\n');
        pendingLine = lines.pop() ?? '';
        for (const rawLine of lines) {
          const line = rawLine.endsWith('\r') ? rawLine.slice(0, -1) : rawLine;
          if (!line.startsWith('data: ')) continue;
          const data = line.slice(6);
          if (data === '[DONE]') break;
          try {
            const delta = JSON.parse(data).delta?.text ?? '';
            assistantText += delta;
            setMessages(prev => {
              const updated = [...prev];
              updated[updated.length - 1] = { role: 'assistant', content: assistantText };
              return updated;
            });
          } catch { /* skip */ }
        }
      }
    } catch (e) {
      const missing = e instanceof Error && e.message === 'api-missing';
      setMessages(prev => [...prev, { role: 'assistant', content: missing ? 'Chưa có API luận giải (/api/interpret). Hệ thống đang ở chế độ rule-based; có thể cấu hình Gemini ở PR6.' : 'Luận giải thất bại, vui lòng thử lại sau.' }]);
    } finally {
      setLoading(false);
      loadingRef.current = false;
    }
  };

  const sendMessage = (text: string, hidden = false) => {
    if (!text.trim() || loadingRef.current) return;
    loadingRef.current = true;
    setLoading(true);

    const userMsg: Message = { role: 'user', content: text, hidden };
    // Capture current messages synchronously via ref (avoids stale closure)
    const apiMessages = [...messagesRef.current, userMsg].map(m => ({
      role: m.role,
      content: m.content,
    }));

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    streamResponse(apiMessages);
  };

  const handleTopicClick = (topicKey: string) => {
    if (loadingRef.current) return;
    setActiveTopic(topicKey);
    sendMessage(TOPIC_PROMPTS[topicKey], true);
  };

  const handleSend = () => {
    sendMessage(input);
  };

  return (
    <div className="flex flex-col h-[min(44rem,80dvh)] min-h-0 min-w-0 rounded-xl overflow-hidden card-glass">

      {/* ── Topic buttons ── */}
      <div className="flex-shrink-0 px-2 pt-2.5 pb-2" style={{ borderBottom: '1px solid var(--t-border)' }}>
        <div className="grid grid-cols-6 gap-1">
          {TOPICS.map(tp => {
            const isActive = activeTopic === tp.key;
            return (
              <button
                key={tp.key}
                onClick={() => handleTopicClick(tp.key)}
                disabled={loading}
                className="py-1.5 text-[10px] font-medium rounded-lg transition-all duration-150 disabled:opacity-40"
                style={{
                  background: isActive ? 'rgba(212,168,67,0.12)' : 'transparent',
                  border: `1px solid ${isActive ? 'rgba(212,168,67,0.3)' : 'var(--t-border)'}`,
                  color: isActive ? 'var(--t-gold)' : 'var(--t-faint)',
                }}
              >
                {lang === 'vi' ? tp.labelVi : tp.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* ── Messages ── */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto overscroll-contain p-4 space-y-4 min-h-0">

        {/* Loading state before first message */}
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <div className="text-4xl mb-3" style={{ color: 'var(--t-gold)', opacity: 0.1 }}>✦</div>
            <p className="text-[10px] animate-pulse" style={{ color: 'var(--t-faint)' }}>
                {t('Đang lập luận giải mệnh bàn…', 'Đang lập luận giải mệnh bàn…')}
            </p>
          </div>
        )}

        <AnimatePresence initial={false}>
          {messages.map((msg, i) => {
            if (msg.role === 'user' && msg.hidden) return null;

            if (msg.role === 'user') {
              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex justify-end"
                >
                  <div
                    className="max-w-[85%] rounded-xl px-3 py-2 text-[11px]"
                    style={{
                      background: 'rgba(212,168,67,0.08)',
                      border: '1px solid rgba(212,168,67,0.18)',
                      color: 'var(--t-gold)',
                    }}
                  >
                    {msg.content}
                  </div>
                </motion.div>
              );
            }

            // Assistant message
            const isLastMsg = i === messages.length - 1;
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <div
                  className="text-[9px] tracking-widest mb-2 flex items-center gap-1.5"
                  style={{ color: 'var(--t-faint)' }}
                >
                  <span style={{ color: 'var(--t-gold)', opacity: 0.4 }}>✦</span>
                  {t('Luận giải Mệnh Lý', 'Luận giải Mệnh Lý')}
                </div>
                <AiContent text={msg.content} streaming={loading && isLastMsg} />
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {/* ── Input ── */}
      <div className="flex-shrink-0 px-3 pb-3 pt-2" style={{ borderTop: '1px solid var(--t-border)' }}>
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && !e.shiftKey && handleSend()}
              placeholder={t('Hỏi tiếp, vd: Năm nay có nên đổi việc?', 'Hỏi tiếp, vd: Năm nay có nên đổi việc?')}
            disabled={loading}
            className="flex-1 rounded-lg px-3 py-2 text-[11px] focus:outline-none transition-colors"
            style={{
              background: 'var(--t-card)',
              border: '1px solid var(--t-border)',
              color: 'var(--t-text)',
            }}
          />
          <button
            onClick={handleSend}
            disabled={loading || !input.trim()}
            className="px-3 py-2 rounded-lg text-[11px] font-medium transition-all disabled:opacity-30 disabled:cursor-not-allowed"
            style={{
              background: 'rgba(212,168,67,0.15)',
              border: '1px solid rgba(212,168,67,0.25)',
              color: 'var(--t-gold)',
            }}
          >
              {loading ? '…' : t('Hỏi', 'Hỏi')}
          </button>
        </div>
      </div>

    </div>
  );
}
