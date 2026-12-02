'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Sparkles, Loader2, Trash2, BookOpen, ChevronRight, History, ChevronDown } from 'lucide-react';
import SiteHeader from '@/components/SiteHeader';
import { TAROT_DECKS, TAROT_DECK_BY_ID } from '@/lib/tarot/decks';
import { TAROT_SPREADS, TAROT_SPREAD_BY_ID } from '@/lib/tarot/spreads';
import { randomBool, shuffleDeck } from '@/lib/tarot/draw';
import { loadTarotHistory, saveTarotHistory, clearTarotHistory, drawnCardsToStored } from '@/lib/tarot/storage';
import { TAROT_CARDS, TAROT_CARD_BY_INDEX } from '@/lib/tarot/cards';
import type { DrawnCard, TarotCard, TarotReading } from '@/lib/tarot/types';

type Phase = 'idle' | 'shuffling' | 'spreading' | 'picking' | 'done';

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
        if (b) return <div key={i} className="flex gap-2 text-[13px] leading-6" style={{ color: 'var(--tx-1)' }}><span style={{ color: 'var(--tx-3)' }}>•</span><span>{renderInline(b[1])}</span></div>;
        if (!line.trim()) return <div key={i} className="h-2" />;
        return <p key={i} className="text-[13px] leading-6 m-0" style={{ color: 'var(--tx-1)' }}>{renderInline(line)}</p>;
      })}
    </div>
  );
}

function readingToSlots(r: TarotReading): Array<DrawnCard | null> {
  const spread = TAROT_SPREAD_BY_ID[r.spreadId] ?? TAROT_SPREADS[0];
  const slots: Array<DrawnCard | null> = Array(spread.cardCount).fill(null);
  r.cards.forEach((c, i) => {
    const pos = spread.positions[i] ?? spread.positions[0];
    const card = TAROT_CARD_BY_INDEX[c.cardIndex] ?? TAROT_CARDS[0];
    slots[i] = { positionId: c.positionId || pos.id, positionLabel: pos.labelVi, positionMeaning: pos.meaningVi, card, reversed: c.reversed };
  });
  return slots;
}

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export default function TarotPage() {
  const reduceMotion = !!useReducedMotion();
  const [deckId, setDeckId] = useState(TAROT_DECKS[0].id);
  const [spreadId, setSpreadId] = useState(TAROT_SPREADS[1].id);
  const [question, setQuestion] = useState('');
  const [phase, setPhase] = useState<Phase>('idle');
  const [shuffledDeck, setShuffledDeck] = useState<TarotCard[]>([]);
  const [pickedFanIndices, setPickedFanIndices] = useState<number[]>([]);
  const [revealedSlots, setRevealedSlots] = useState<Array<DrawnCard | null>>([]);
  const [history, setHistory] = useState<TarotReading[]>([]);
  const [aiText, setAiText] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');
  const [aiExpanded, setAiExpanded] = useState(false);
  const [showCardDetails, setShowCardDetails] = useState(false);
  const [expandedCards, setExpandedCards] = useState<number[]>([]);
  const [showFullDeck, setShowFullDeck] = useState(false);
  const [fanReady, setFanReady] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const pickRef = useRef<HTMLDivElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  const step2Ref = useRef<HTMLDivElement>(null);
  const shuffleRunRef = useRef(0);

  const deck = TAROT_DECK_BY_ID[deckId] ?? TAROT_DECKS[0];
  const spread = TAROT_SPREAD_BY_ID[spreadId] ?? TAROT_SPREADS[0];
  const revealedCards = useMemo(() => revealedSlots.filter((c): c is DrawnCard => !!c), [revealedSlots]);
  const pickedSet = useMemo(() => new Set(pickedFanIndices), [pickedFanIndices]);

  useEffect(() => { setHistory(loadTarotHistory()); }, []);
  useEffect(() => {
    const update = () => setIsMobile(window.innerWidth < 768);
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  const resetReading = () => {
    shuffleRunRef.current += 1;
    setPhase('idle');
    setShuffledDeck([]);
    setPickedFanIndices([]);
    setRevealedSlots([]);
    setFanReady(false);
    setAiText('');
    setAiError('');
    setAiExpanded(false);
    setShowCardDetails(false);
    setExpandedCards([]);
  };

  const onSelectDeck = (id: string) => {
    setDeckId(id);
    if (phase !== 'idle') resetReading();
  };
  const onSelectSpread = (id: string) => {
    setSpreadId(id);
    if (phase !== 'idle') resetReading();
  };

  const startShuffle = async () => {
    if (phase === 'shuffling' || phase === 'spreading') return;
    const runId = ++shuffleRunRef.current;
    setPhase('shuffling');
    setShuffledDeck([]);
    setPickedFanIndices([]);
    setRevealedSlots(Array(spread.cardCount).fill(null));
    setFanReady(false);
    setAiText('');
    setAiError('');
    setTimeout(() => pickRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 60);

    const shuffleMs = reduceMotion ? 180 : 1200;
    await wait(shuffleMs);
    if (shuffleRunRef.current !== runId) return;
    const nextDeck = shuffleDeck(TAROT_CARDS);
    setShuffledDeck(nextDeck);
    setPhase('spreading');
    const spreadMs = reduceMotion ? 120 : 900;
    await wait(spreadMs);
    if (shuffleRunRef.current !== runId) return;
    setFanReady(true);
    setPhase('picking');
  };

  const pickCard = (fanIndex: number) => {
    if (phase !== 'picking') return;
    if (fanIndex < 0 || fanIndex >= shuffledDeck.length) return;
    if (pickedSet.has(fanIndex)) return;
    const slotIndex = revealedSlots.findIndex((s) => s === null);
    if (slotIndex < 0) return;
    const pos = spread.positions[slotIndex];
    const card = shuffledDeck[fanIndex];
    if (!card || !pos) return;
    const drawn: DrawnCard = {
      positionId: pos.id,
      positionLabel: pos.labelVi,
      positionMeaning: pos.meaningVi,
      card,
      reversed: randomBool(),
    };
    const nextSlots = [...revealedSlots];
    nextSlots[slotIndex] = drawn;
    const nextPicked = [...pickedFanIndices, fanIndex];
    setPickedFanIndices(nextPicked);
    setRevealedSlots(nextSlots);

    const done = nextSlots.every(Boolean);
    if (done) {
      setPhase('done');
      setAiExpanded(false);
      setShowCardDetails(false);
      setExpandedCards([0]);
      const rec: TarotReading = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        createdAt: new Date().toISOString(),
        deckId,
        spreadId,
        question: question.trim(),
        cards: drawnCardsToStored(nextSlots as DrawnCard[]),
      };
      setHistory(saveTarotHistory(rec));
      setTimeout(() => resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 180);
    }
  };

  const loadReading = (r: TarotReading) => {
    shuffleRunRef.current += 1;
    setDeckId(r.deckId);
    setSpreadId(r.spreadId);
    setQuestion(r.question || '');
    setShuffledDeck([]);
    setPickedFanIndices([]);
    setFanReady(false);
    const slots = readingToSlots(r);
    setRevealedSlots(slots);
    setPhase('done');
    setAiText('');
    setAiError('');
    setAiExpanded(false);
    setShowCardDetails(false);
    setExpandedCards(slots.length ? [0] : []);
    setTimeout(() => resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80);
  };

  const analyzeWithAI = async () => {
    if (!revealedCards.length || aiLoading) return;
    setAiLoading(true); setAiError(''); setAiText(''); setAiExpanded(false);
    try {
      const res = await fetch('/api/tarot', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question, deck: { id: deck.id, nameVi: deck.nameVi, nameEn: deck.nameEn }, spread: { id: spread.id, nameVi: spread.nameVi }, cards: revealedCards, lang: 'vi' }),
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
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n'); buffer = lines.pop() || '';
        for (const line of lines) {
          if (!line.startsWith('data: ')) continue;
          const data = line.slice(6).trim();
          if (data === '[DONE]') continue;
          try { const json = JSON.parse(data); if (json?.delta?.text) setAiText((p) => p + json.delta.text); } catch {}
        }
      }
    } catch (e: any) { setAiError(e?.message || 'Không thể kết nối AI'); }
    finally { setAiLoading(false); }
  };

  const primary = revealedCards.find((c) => c.positionId === 'outcome' || c.positionId === 'focus' || c.positionId === 'present') ?? revealedCards[0];
  const deckForFan = shuffledDeck.length ? shuffledDeck : TAROT_CARDS;
  const fanCount = deckForFan.length;
  const fanMid = (fanCount - 1) / 2;
  const fanMaxOffset = Math.max(fanMid, 1);
  const mobileFan = isMobile;
  const fanAngle = mobileFan ? 0.2 : 0.3;
  const fanXStep = mobileFan ? 12 : 18;
  const fanLift = mobileFan ? 0.7 : 1.0;
  const fanCardW = mobileFan ? 64 : 92;
  const fanCardH = mobileFan ? 104 : 150;
  const spreadStep = mobileFan ? 22 : 30;
  const spreadTotalW = Math.max((fanCount - 1) * spreadStep + fanCardW, 320);
  const fanTotalW = Math.max(Math.ceil(fanMaxOffset * fanXStep * 2 + fanCardW + 24), 320);
  const fanAreaH = mobileFan ? 290 : 360;

  const getFanTarget = (i: number) => {
    const offset = i - fanMid;
    const rotate = offset * fanAngle;
    const x = offset * fanXStep;
    const y = -Math.pow(Math.abs(offset) / fanMaxOffset, 1.7) * fanLift * 34;
    return { x, y, rotate, zIndex: i + 1 };
  };
  const getSpreadTarget = (i: number) => {
    const x = i * spreadStep - ((fanCount - 1) * spreadStep) / 2;
    const y = Math.sin((i / fanCount) * Math.PI) * -8;
    return { x, y, rotate: (i - fanMid) * 0.03, zIndex: i + 1 };
  };

  return (
    <div className="min-h-screen flex flex-col" style={{ background: 'var(--bg-0)' }}>
      <SiteHeader />
      <main className="flex-1 mx-auto w-full max-w-[1560px] px-6 py-10 md:py-14">
        <div className="mb-8 pb-6" style={{ borderBottom: '1px solid var(--bdr)' }}>
          <p className="text-[12px] tracking-[0.18em] mb-2" style={{ color: 'var(--tx-3)' }}>04 · TAROT · TRẢI BÀI & LUẬN GIẢI</p>
          <h1 className="font-editorial text-[28px] md:text-[34px] font-semibold tracking-tight" style={{ color: 'var(--tx-0)' }}>Tarot</h1>
          <p className="mt-2 text-[13.5px] max-w-2xl" style={{ color: 'var(--tx-2)' }}>Chọn bộ bài, đặt câu hỏi, xào bài và tự rút từng lá. AI luận giải theo dữ liệu trải bài, có fallback rule-based.</p>
        </div>

        <div className="space-y-6">
            <section className="rounded-xl p-6" style={{ background: 'var(--bg-card)', border: '1px solid var(--bdr-med)' }}>
              <div className="flex items-center justify-between gap-3 mb-4">
                <div>
                  <div className="text-[11px] tracking-[0.12em]" style={{ color: 'var(--tx-3)' }}>BƯỚC 1</div>
                  <h2 className="font-editorial text-[22px] font-semibold" style={{ color: 'var(--tx-0)' }}>Chọn bộ bài</h2>
                </div>
                <button type="button" onClick={() => step2Ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })} className="text-[12px] flex items-center gap-1" style={{ color: 'var(--ac)' }}>Tiếp tục <ChevronRight size={14} /></button>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {TAROT_DECKS.map((d) => {
                  const active = d.id === deckId;
                  return (
                    <button key={d.id} type="button" onClick={() => onSelectDeck(d.id)}
                      className="rounded-xl p-3 text-left transition-all"
                      style={{ background: active ? 'var(--ac-bg)' : 'var(--bg-1)', border: `1px solid ${active ? 'var(--ac-bdr)' : 'var(--bdr)'}` }}>
                      <div className="rounded-lg overflow-hidden mb-3" style={{ border: '1px solid var(--bdr)', background: 'var(--bg-2)' }}>
                        <img src={d.coverPath} alt={d.nameVi} style={{ display: 'block', width: '100%', height: 'auto', aspectRatio: '3 / 4.2', objectFit: 'cover' }} />
                      </div>
                      <div className="text-[13px] font-medium" style={{ color: active ? 'var(--ac)' : 'var(--tx-0)' }}>{d.nameVi}</div>
                      <div className="text-[11px] mt-1 leading-relaxed" style={{ color: 'var(--tx-3)' }}>{d.descriptionVi}</div>
                    </button>
                  );
                })}
              </div>
            </section>

            <section ref={step2Ref} className="rounded-xl p-6" style={{ background: 'var(--bg-card)', border: '1px solid var(--bdr-med)' }}>
              <div className="text-[11px] tracking-[0.12em] mb-1" style={{ color: 'var(--tx-3)' }}>BƯỚC 2</div>
              <h2 className="font-editorial text-[22px] font-semibold mb-4" style={{ color: 'var(--tx-0)' }}>Câu hỏi và cách trải bài</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-[12px] font-medium mb-1.5" style={{ color: 'var(--tx-2)' }}>Câu hỏi của bạn</label>
                  <input value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="Vd: Tôi có nên nhận offer này không?" className="input-base text-[13px]" />
                </div>
                <div>
                  <label className="block text-[12px] font-medium mb-2" style={{ color: 'var(--tx-2)' }}>Chọn kiểu trải bài</label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                    {TAROT_SPREADS.map((s) => {
                      const active = s.id === spreadId;
                      return (
                        <button key={s.id} type="button" onClick={() => onSelectSpread(s.id)}
                          className="rounded-lg p-3 text-left" style={{ background: active ? 'var(--ac-bg)' : 'var(--bg-1)', border: `1px solid ${active ? 'var(--ac-bdr)' : 'var(--bdr)'}` }}>
                          <div className="text-[13px] font-medium" style={{ color: active ? 'var(--ac)' : 'var(--tx-0)' }}>{s.nameVi}</div>
                          <div className="text-[11px] mt-0.5" style={{ color: 'var(--tx-3)' }}>{s.cardCount} lá</div>
                          <div className="text-[11.5px] mt-1 leading-relaxed" style={{ color: 'var(--tx-2)' }}>{s.descriptionVi}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button type="button" onClick={startShuffle} disabled={phase === 'shuffling' || phase === 'spreading'} className="btn-primary py-2.5 px-4">
                    {(phase === 'shuffling' || phase === 'spreading') ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
                    <span>{phase === 'shuffling' ? 'Đang xào bài...' : phase === 'spreading' ? 'Đang trải bài...' : 'Xào bài & bắt đầu rút'}</span>
                  </button>
                  <button type="button" onClick={() => setShowFullDeck((v) => !v)} className="btn-ghost py-2.5 px-4"><BookOpen size={14} /><span>{showFullDeck ? 'Ẩn full deck' : 'Xem full deck'}</span></button>
                </div>
              </div>
            </section>

            <section ref={pickRef} className="rounded-xl p-6 md:p-8" style={{ background: 'var(--bg-card)', border: '1px solid var(--bdr-med)' }}>
              <div className="text-[11px] tracking-[0.12em] mb-1 text-center" style={{ color: 'var(--tx-3)' }}>BƯỚC 3</div>
              <h2 className="font-editorial text-[22px] font-semibold mb-2 text-center" style={{ color: 'var(--tx-0)' }}>Xào bài và rút bài</h2>
              <p className="text-[12.5px] text-center mb-6" style={{ color: 'var(--tx-2)' }}>
                {phase === 'idle' && 'Bấm "Xào bài & bắt đầu rút" để xào và trải toàn bộ bộ bài.'}
                {phase === 'shuffling' && 'Đang xào bài...'}
                {phase === 'spreading' && 'Đang trải toàn bộ lá bài...'}
                {phase === 'picking' && `Chọn ${spread.cardCount} lá từ bộ bài. Đã rút ${revealedCards.length}/${spread.cardCount}.`}
                {phase === 'done' && `Bạn đã rút đủ ${spread.cardCount} lá.`}
              </p>

              <div className="relative rounded-xl p-3 md:p-4 mb-6" style={{ background: 'var(--bg-1)', border: '1px solid var(--bdr)' }}>
                <div className="text-[11px] text-center mb-2" style={{ color: 'var(--tx-3)' }}>
                  {phase === 'picking' ? 'Bấm vào từng lá úp trong quạt bài để rút và lật' : phase === 'spreading' ? 'Toàn bộ 78 lá đang được trải ngang...' : phase === 'shuffling' ? 'Đang xào toàn bộ bộ bài...' : 'Bộ bài'}
                </div>
                <div className="overflow-x-auto overflow-y-visible pb-2" style={{ WebkitOverflowScrolling: 'touch' }}>
                  <div className="relative mx-auto" style={{ width: phase === 'spreading' ? spreadTotalW : phase === 'idle' || phase === 'shuffling' ? '100%' : fanTotalW, minWidth: phase === 'spreading' ? spreadTotalW : phase === 'idle' || phase === 'shuffling' ? 320 : fanTotalW, height: fanAreaH }}>
                    {phase === 'shuffling' && (
                      <div className="absolute inset-0 flex items-center justify-center">
                        {Array.from({ length: 10 }).map((_, i) => (
                          <motion.img key={i} src={deck.backPath} alt="" className="absolute rounded-[10px] object-cover"
                            style={{ width: fanCardW, height: fanCardH, border: '1px solid rgba(255,255,255,0.14)', boxShadow: '0 8px 18px rgba(0,0,0,0.18)' }}
                            animate={reduceMotion ? { opacity: 1 - i * 0.06 } : {
                              x: [0, i % 2 === 0 ? -28 - i * 2 : 28 + i * 2, 0, i % 2 === 0 ? 18 : -18, 0],
                              y: [0, -4 - (i % 3), 0, -2, 0],
                              rotate: [0, i % 2 === 0 ? -8 : 8, 0, i % 2 === 0 ? 5 : -5, 0],
                            }}
                            transition={reduceMotion ? { duration: 0.2 } : { duration: 1.15, repeat: Infinity, delay: i * 0.03, ease: 'easeInOut' }}
                          />
                        ))}
                      </div>
                    )}

                    {(phase === 'spreading' || phase === 'picking' || phase === 'done') && deckForFan.map((card, i) => {
                      const picked = pickedSet.has(i);
                      const spreadT = getSpreadTarget(i);
                      const fanT = getFanTarget(i);
                      const target = fanReady || phase === 'picking' || phase === 'done' ? fanT : spreadT;
                      const canPick = phase === 'picking' && !picked && revealedCards.length < spread.cardCount;
                      return (
                        <motion.button key={`${card.id}-${i}`} type="button" disabled={!canPick}
                          onClick={() => pickCard(i)}
                          className="absolute left-1/2 bottom-3 rounded-[10px] p-0"
                          initial={false}
                          animate={{
                            x: target.x - fanCardW / 2,
                            y: target.y,
                            rotate: target.rotate,
                            opacity: picked ? 0.16 : 1,
                            scale: canPick ? 1 : picked ? 0.97 : 1,
                          }}
                          transition={reduceMotion ? { duration: 0.12 } : { type: 'spring', stiffness: 120, damping: 18, mass: 0.7 }}
                          style={{
                            width: fanCardW, height: fanCardH, zIndex: target.zIndex,
                            transformOrigin: 'bottom center',
                            border: picked ? '1px solid var(--bdr)' : '1px solid rgba(255,255,255,0.16)',
                            boxShadow: canPick ? '0 10px 24px rgba(0,0,0,0.22), 0 2px 6px rgba(0,0,0,0.12)' : '0 6px 14px rgba(0,0,0,0.16)',
                            cursor: canPick ? 'pointer' : 'default',
                            background: 'var(--bg-2)',
                            overflow: 'hidden',
                          }}
                          whileHover={canPick && !reduceMotion ? { y: target.y - 12, scale: 1.04, zIndex: 200 } : undefined}
                        >
                          <img src={deck.backPath} alt="Lá bài úp" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                        </motion.button>
                      );
                    })}

                    {phase === 'idle' && (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="relative" style={{ width: fanCardW + 60, height: fanCardH + 50 }}>
                          {Array.from({ length: 7 }).map((_, i) => {
                            const offset = i - 3;
                            return <img key={i} src={deck.backPath} alt="" className="absolute left-1/2 bottom-0 rounded-[10px] object-cover" style={{ width: fanCardW, height: fanCardH, transform: `translateX(calc(-50% + ${offset * (mobileFan ? 14 : 18)}px)) rotate(${offset * 5}deg)`, border: '1px solid rgba(255,255,255,0.14)', boxShadow: '0 8px 18px rgba(0,0,0,0.18)', opacity: 0.88 }} />;
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div>
                <div className="text-[11px] tracking-[0.08em] text-center mb-3" style={{ color: 'var(--tx-3)' }}>LÁ ĐÃ RÚT</div>
                <div className="flex flex-wrap justify-center items-start gap-4 md:gap-5">
                  {spread.positions.map((pos, i) => {
                    const c = revealedSlots[i];
                    const isNext = phase === 'picking' && !c && revealedSlots.findIndex((s) => !s) === i;
                    return (
                      <div key={pos.id} className="flex flex-col items-center text-center" style={{ width: spread.cardCount > 6 ? 132 : spread.cardCount > 3 ? 160 : 188 }}>
                        <div className="text-[11px] mb-2 min-h-[32px] flex items-end justify-center leading-snug" style={{ color: isNext ? 'var(--ac)' : 'var(--tx-3)' }}>{pos.labelVi}</div>
                        <div className="relative w-full aspect-[3/5] rounded-[12px] overflow-hidden" style={{ border: `1px solid ${isNext ? 'var(--ac-bdr)' : 'rgba(255,255,255,0.14)'}`, background: 'var(--bg-1)', boxShadow: c ? '0 10px 24px rgba(0,0,0,0.2)' : 'inset 0 0 0 1px rgba(255,255,255,0.02)' }}>
                          {c ? (
                            <motion.div initial={reduceMotion ? false : { opacity: 0, y: 24, scale: 0.92 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.35 }} className="absolute inset-0">
                              <motion.div className="absolute inset-0" initial={reduceMotion ? false : { rotateY: 180 }} animate={{ rotateY: c.reversed ? 180 : 0 }} transition={{ duration: reduceMotion ? 0 : 0.45 }} style={{ transformStyle: 'preserve-3d' }}>
                                <img src={deck.cardPath(c.card.index)} alt={c.card.nameVi} className="absolute inset-0 w-full h-full object-cover" />
                              </motion.div>
                            </motion.div>
                          ) : (
                            <div className="absolute inset-0 flex items-center justify-center text-[11px] px-2" style={{ color: 'var(--tx-4)' }}>{isNext ? 'Chọn lá tiếp theo' : 'Chờ rút'}</div>
                          )}
                        </div>
                        <div className="mt-2 text-[12px] font-medium leading-tight min-h-[32px]" style={{ color: c ? 'var(--tx-0)' : 'var(--tx-4)' }}>{c ? c.card.nameVi : '—'}</div>
                        <div className="text-[11px] mt-0.5 min-h-[16px]" style={{ color: c ? (c.reversed ? 'var(--ji)' : 'var(--ac)') : 'transparent' }}>{c ? (c.reversed ? 'Ngược' : 'Xuôi') : '.'}</div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>

            {phase === 'done' && primary && (
              <section ref={resultRef} className="rounded-xl p-6 md:p-8 space-y-5" style={{ background: 'var(--bg-card)', border: '1px solid var(--bdr-med)' }}>
                <div className="pb-4" style={{ borderBottom: '1px solid var(--bdr)' }}>
                  <div className="text-[12px] mb-1" style={{ color: 'var(--tx-3)' }}>{question ? `Câu hỏi: ${question}` : 'Luận giải trải bài'}</div>
                  <h2 className="font-editorial text-[24px] font-semibold" style={{ color: 'var(--tx-0)' }}>Lá trọng tâm: {primary.card.nameVi}</h2>
                  <div className="text-[12.5px] mt-1" style={{ color: 'var(--tx-2)' }}>{primary.positionLabel} · {primary.reversed ? 'Ngược' : 'Xuôi'}</div>
                </div>
                <div className="rounded-lg p-4" style={{ background: 'var(--bg-1)', border: '1px solid var(--bdr)' }}>
                  <div className="flex items-center justify-between gap-3 mb-3">
                    <div>
                      <div className="text-[12px] font-semibold" style={{ color: 'var(--tx-0)' }}>Luận giải AI theo câu hỏi</div>
                      <div className="text-[11.5px]" style={{ color: 'var(--tx-3)' }}>Gemini phân tích theo dữ liệu trải bài. Nếu AI lỗi/quota, hệ thống fallback rule-based.</div>
                    </div>
                    <button type="button" onClick={analyzeWithAI} disabled={aiLoading} className="btn-primary py-2 px-3 text-[12px]">
                      {aiLoading ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
                      <span>{aiLoading ? 'Đang luận giải...' : 'Luận giải AI'}</span>
                    </button>
                  </div>
                  {aiError && <div className="text-[12px]" style={{ color: 'var(--ji)' }}>{aiError}</div>}
                  {aiText && (
                    <div className="rounded-lg px-4 py-3" style={{ background: 'var(--bg-0)', border: '1px solid var(--bdr)' }}>
                      <div className="relative">
                        <div style={aiExpanded ? undefined : { maxHeight: 360, overflow: 'hidden' }}>
                          <AiMarkdown text={aiText} />
                        </div>
                        {!aiExpanded && aiText.length > 900 && (
                          <div className="absolute inset-x-0 bottom-0 h-16 pointer-events-none" style={{ background: 'linear-gradient(to bottom, rgba(0,0,0,0), var(--bg-0))' }} />
                        )}
                      </div>
                      {aiText.length > 900 && (
                        <button type="button" onClick={() => setAiExpanded((v) => !v)} className="mt-2 text-[12px] font-medium" style={{ color: 'var(--ac)' }}>
                          {aiExpanded ? 'Thu gọn luận giải AI' : 'Xem thêm luận giải AI'}
                        </button>
                      )}
                    </div>
                  )}
                  {!aiText && !aiError && !aiLoading && <div className="text-[12.5px]" style={{ color: 'var(--tx-3)' }}>Bấm "Luận giải AI" để nhận diễn giải cá nhân hóa.</div>}
                </div>

                <div className="rounded-lg" style={{ background: 'var(--bg-1)', border: '1px solid var(--bdr)' }}>
                  <button type="button" onClick={() => setShowCardDetails((v) => !v)} className="w-full flex items-center justify-between gap-3 p-4 text-left">
                    <div>
                      <div className="text-[13px] font-semibold" style={{ color: 'var(--tx-0)' }}>Luận giải từng lá ({revealedCards.length})</div>
                      <div className="text-[11.5px] mt-0.5" style={{ color: 'var(--tx-3)' }}>Mở khi bạn muốn xem chi tiết ý nghĩa từng lá trong trải bài.</div>
                    </div>
                    <ChevronDown size={16} style={{ color: 'var(--tx-3)', transform: showCardDetails ? 'rotate(180deg)' : undefined, transition: 'transform 0.2s' }} />
                  </button>
                  {showCardDetails && (
                    <div className="px-4 pb-4 space-y-2">
                      {revealedCards.map((c, i) => {
                        const m = c.reversed ? c.card.reversed : c.card.upright;
                        const open = expandedCards.includes(i);
                        return (
                          <div key={`detail-${c.card.id}-${i}`} className="rounded-lg" style={{ background: 'var(--bg-0)', border: '1px solid var(--bdr)' }}>
                            <button type="button" onClick={() => setExpandedCards((prev) => prev.includes(i) ? prev.filter((x) => x !== i) : [...prev, i])} className="w-full flex items-center justify-between gap-3 p-3 text-left">
                              <div>
                                <div className="text-[13px] font-semibold" style={{ color: 'var(--tx-0)' }}>{c.positionLabel}: {c.card.nameVi} <span style={{ color: c.reversed ? 'var(--ji)' : 'var(--ac)' }}>({c.reversed ? 'Ngược' : 'Xuôi'})</span></div>
                                <div className="text-[12px] mt-0.5 line-clamp-1" style={{ color: 'var(--tx-3)' }}>{m.core}</div>
                              </div>
                              <ChevronDown size={15} style={{ color: 'var(--tx-3)', flexShrink: 0, transform: open ? 'rotate(180deg)' : undefined, transition: 'transform 0.2s' }} />
                            </button>
                            {open && (
                              <div className="px-3 pb-3">
                                <div className="text-[12px] mb-1.5" style={{ color: 'var(--tx-3)' }}>{c.positionMeaning}</div>
                                <p className="text-[13px] leading-relaxed m-0" style={{ color: 'var(--tx-1)' }}>{m.core}</p>
                                <div className="text-[12.5px] mt-2" style={{ color: 'var(--tx-2)' }}><b>Lời khuyên:</b> {m.advice}</div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </section>
            )}

            {showFullDeck && (
              <section className="rounded-xl p-6" style={{ background: 'var(--bg-card)', border: '1px solid var(--bdr-med)' }}>
                <div className="flex items-center justify-between mb-4">
                  <div className="text-[14px] font-semibold" style={{ color: 'var(--tx-0)' }}>Full deck · {deck.nameVi}</div>
                  <div className="text-[12px]" style={{ color: 'var(--tx-3)' }}>78 lá</div>
                </div>
                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-3">
                  {TAROT_CARDS.map((c) => (
                    <div key={c.id} className="rounded-lg p-2" style={{ background: 'var(--bg-1)', border: '1px solid var(--bdr)' }}>
                      <div className="relative aspect-[3/5] rounded overflow-hidden mb-1.5"><img src={deck.cardPath(c.index)} alt={c.nameVi} className="absolute inset-0 w-full h-full object-cover" loading="lazy" /></div>
                      <div className="text-[10.5px] leading-tight" style={{ color: 'var(--tx-1)' }}>{c.index}. {c.nameVi}</div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            <section className="rounded-xl p-5 md:p-6" style={{ background: 'var(--bg-card)', border: '1px solid var(--bdr-med)' }}>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2 text-[13px] font-medium" style={{ color: 'var(--tx-0)' }}><History size={14} /><span>Lịch sử gần đây</span></div>
                {history.length > 0 && <button type="button" onClick={() => { clearTarotHistory(); setHistory([]); }} className="text-[11px] flex items-center gap-1" style={{ color: 'var(--tx-3)' }}><Trash2 size={12} />Xóa lịch sử</button>}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-[320px] overflow-auto pr-1">
                {history.length === 0 && <div className="text-[12px]" style={{ color: 'var(--tx-3)' }}>Chưa có lịch sử.</div>}
                {history.map((h) => (
                  <button key={h.id} type="button" onClick={() => loadReading(h)} className="w-full text-left rounded-lg p-3 transition-colors" style={{ background: 'var(--bg-1)', border: '1px solid var(--bdr)' }}>
                    <div className="text-[12.5px] font-medium" style={{ color: 'var(--tx-0)' }}>{TAROT_SPREAD_BY_ID[h.spreadId]?.nameVi || 'Trải bài'} · {TAROT_DECK_BY_ID[h.deckId]?.nameVi || 'Deck'}</div>
                    <div className="text-[11px] mt-0.5 truncate" style={{ color: 'var(--tx-3)' }}>{h.question || new Date(h.createdAt).toLocaleString('vi-VN')}</div>
                  </button>
                ))}
              </div>
            </section>
          </div>
      </main>
    </div>
  );
}
