'use client';

import { useMemo, useRef, useState } from 'react';
import { Loader2, Sparkles, MapPin, Orbit, SunMoon, Pencil, RotateCcw, Download, Copy, Check } from 'lucide-react';
import SiteHeader from '@/components/SiteHeader';
import { fetchAstroChart, fetchAstroTimeline } from '@/lib/astro/client';
import { ASTRO_LOCATIONS, TZ_OPTIONS } from '@/lib/astro/locations';
import { aspectLabelVi } from '@/lib/astro/constants';
import type { AstroChartResponse, AstroChartType, AstroGender, AstroTimelineResponse } from '@/lib/astro/types';

type BirthForm = {
  name: string;
  gender: AstroGender;
  year: string; month: string; day: string;
  hour: string; minute: string;
  city: string; nation: string;
  lat: string; lng: string; tzStr: string;
  locationMode: 'city' | 'manual';
};

const DEFAULT_FORM: BirthForm = {
  name: '', gender: 'male', year: '1995', month: '1', day: '1', hour: '12', minute: '0',
  city: 'Hà Nội', nation: 'VN', lat: '21.0278', lng: '105.8342', tzStr: 'Asia/Ho_Chi_Minh', locationMode: 'city',
};

function renderInline(text: string) {
  const parts = text.split(/\*\*(.+?)\*\*/g);
  return parts.map((p, j) => j % 2 === 1 ? <strong key={j} style={{ color: 'var(--tx-0)', fontWeight: 600 }}>{p}</strong> : p);
}
function AiMarkdown({ text }: { text: string }) {
  const lines = text.split('\n');
  return <div className="space-y-1">{lines.map((line, i) => {
    const h = line.match(/^#{1,3}\s+(.*)/);
    if (h) return <div key={i} className="pt-3 first:pt-0 pb-1 text-[13.5px] font-semibold" style={{ color: 'var(--tx-0)' }}>{renderInline(h[1])}</div>;
    const b = line.match(/^[-*]\s+(.*)/);
    if (b) return <div key={i} className="flex gap-2 text-[13px] leading-6" style={{ color: 'var(--tx-1)' }}><span style={{ color: 'var(--tx-3)' }}>•</span><span>{renderInline(b[1])}</span></div>;
    if (!line.trim()) return <div key={i} className="h-2" />;
    return <p key={i} className="text-[13px] leading-6 m-0" style={{ color: 'var(--tx-1)' }}>{renderInline(line)}</p>;
  })}</div>;
}

function num(v: string, fallback = 0) { const n = Number(v); return Number.isFinite(n) ? n : fallback; }

const SORTED_LOCATIONS = [...ASTRO_LOCATIONS].sort((a, b) => a.label.localeCompare(b.label, 'vi'));

type LocationFieldsProps = {
  f: BirthForm;
  setF: (fn: (p: BirthForm) => BirthForm) => void;
  query: string;
  setQuery: (v: string) => void;
  onPick: (id: string) => void;
  isBirth: boolean;
};

function LocationFields({ f, setF, query, setQuery, onPick, isBirth }: LocationFieldsProps) {
  const [open, setOpen] = useState(false);
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const base = !q ? SORTED_LOCATIONS : SORTED_LOCATIONS.filter((l) => l.label.toLowerCase().includes(q) || l.search.includes(q) || l.tzStr.toLowerCase().includes(q));
    return base.slice(0, 120);
  }, [query]);

  return (
    <div className="space-y-3">
      <div className="relative">
        <label className="block text-[12px] font-medium mb-1.5" style={{ color: 'var(--tx-2)' }}>Thành phố / địa điểm</label>
        <input
          value={query}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 120)}
          onChange={(e) => { const v = e.target.value; setQuery(v); setF((p) => ({ ...p, city: v })); setOpen(true); }}
          className="input-base text-[13px]"
          placeholder="Gõ để tìm nhanh..."
        />
        {open && (
          <div className="absolute z-20 mt-1 w-full rounded-lg overflow-auto shadow-lg" style={{ maxHeight: 220, background: 'var(--bg-card)', border: '1px solid var(--bdr-med)' }}>
            {filtered.length === 0 && <div className="px-3 py-2 text-[12px]" style={{ color: 'var(--tx-3)' }}>Không tìm thấy địa điểm</div>}
            {filtered.map((l) => (
              <button
                key={l.id}
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => { onPick(l.id); setOpen(false); }}
                className="w-full text-left px-3 py-2 text-[12.5px] hover:bg-[var(--bg-1)]"
                style={{ background: f.city === l.label ? 'var(--ac-bg)' : 'transparent', color: f.city === l.label ? 'var(--ac)' : 'var(--tx-1)', borderBottom: '1px solid var(--bdr)' }}
              >
                {l.label}
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div><label className="block text-[12px] mb-1.5" style={{ color: 'var(--tx-2)' }}>Vĩ độ (lat)</label><input value={f.lat} onChange={(e) => setF((p) => ({ ...p, lat: e.target.value, locationMode: 'manual' }))} className="input-base text-[13px]" /></div>
        <div><label className="block text-[12px] mb-1.5" style={{ color: 'var(--tx-2)' }}>Kinh độ (lng)</label><input value={f.lng} onChange={(e) => setF((p) => ({ ...p, lng: e.target.value, locationMode: 'manual' }))} className="input-base text-[13px]" /></div>
        <div><label className="block text-[12px] mb-1.5" style={{ color: 'var(--tx-2)' }}>Múi giờ (IANA)</label>
          <input list={`tz-${isBirth ? 'birth' : 'return'}`} value={f.tzStr} onChange={(e) => setF((p) => ({ ...p, tzStr: e.target.value, locationMode: 'manual' }))} className="input-base text-[13px]" />
          <datalist id={`tz-${isBirth ? 'birth' : 'return'}`}>{TZ_OPTIONS.map((tz) => <option key={tz} value={tz} />)}</datalist>
        </div>
      </div>
      <div className="text-[11.5px]" style={{ color: 'var(--tx-3)' }}><MapPin size={12} className="inline mr-1" />{f.city || 'Chưa chọn'} · {f.lat}, {f.lng} · {f.tzStr}</div>
    </div>
  );
}

export default function AstroPage() {
  const [form, setForm] = useState<BirthForm>(DEFAULT_FORM);
  const [natalOn, setNatalOn] = useState(true);
  const [returnOn, setReturnOn] = useState(false);
  const [returnYear, setReturnYear] = useState(String(new Date().getFullYear()));
  const [returnLocSame, setReturnLocSame] = useState(true);
  const [returnForm, setReturnForm] = useState<BirthForm>({ ...DEFAULT_FORM, name: '', city: 'Hà Nội', nation: 'VN', lat: '21.0278', lng: '105.8342', tzStr: 'Asia/Ho_Chi_Minh' });
  const [transitLocSameAsReturn, setTransitLocSameAsReturn] = useState(true);
  const [transitForm, setTransitForm] = useState<BirthForm>({ ...DEFAULT_FORM, name: '', city: 'Hà Nội', nation: 'VN', lat: '21.0278', lng: '105.8342', tzStr: 'Asia/Ho_Chi_Minh' });
  const [locationQuery, setLocationQuery] = useState('Hà Nội');
  const [returnLocationQuery, setReturnLocationQuery] = useState('Hà Nội');
  const [transitLocationQuery, setTransitLocationQuery] = useState('Hà Nội');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [charts, setCharts] = useState<Partial<Record<AstroChartType, AstroChartResponse>>>({});
  const [timeline, setTimeline] = useState<AstroTimelineResponse | null>(null);
  const [timelineError, setTimelineError] = useState('');
  const [aiText, setAiText] = useState<Record<string, string>>({});
  const [aiLoading, setAiLoading] = useState<Record<string, boolean>>({});
  const [aiError, setAiError] = useState<Record<string, string>>({});
  const [aiMeta, setAiMeta] = useState<Record<string, { provider?: string; cacheHit?: boolean; warning?: string | null }>>({});
  const [copied, setCopied] = useState<Record<string, boolean>>({});
  const resultRef = useRef<HTMLDivElement>(null);

  // location filtering is handled locally in LocationFields for responsiveness

  const applyLocation = (id: string) => {
    const loc = ASTRO_LOCATIONS.find((l) => l.id === id);
    if (!loc) return;
    setForm((f) => ({ ...f, city: loc.label, nation: loc.country, lat: String(loc.lat), lng: String(loc.lng), tzStr: loc.tzStr, locationMode: 'city' }));
    setLocationQuery(loc.label);
  };
  const applyReturnLocation = (id: string) => {
    const loc = ASTRO_LOCATIONS.find((l) => l.id === id);
    if (!loc) return;
    setReturnForm((f) => ({ ...f, city: loc.label, nation: loc.country, lat: String(loc.lat), lng: String(loc.lng), tzStr: loc.tzStr, locationMode: 'city' }));
    setReturnLocationQuery(loc.label);
  };
  const applyTransitLocation = (id: string) => {
    const loc = ASTRO_LOCATIONS.find((l) => l.id === id);
    if (!loc) return;
    setTransitForm((f) => ({ ...f, city: loc.label, nation: loc.country, lat: String(loc.lat), lng: String(loc.lng), tzStr: loc.tzStr, locationMode: 'city' }));
    setTransitLocationQuery(loc.label);
  };

  const validateBirth = (f: BirthForm) => {
    const year = num(f.year); const month = num(f.month); const day = num(f.day);
    const hour = num(f.hour); const minute = num(f.minute);
    const lat = num(f.lat, NaN); const lng = num(f.lng, NaN);
    if (!year || month < 1 || month > 12 || day < 1 || day > 31) throw new Error('Ngày sinh không hợp lệ');
    if (hour < 0 || hour > 23 || minute < 0 || minute > 59) throw new Error('Giờ sinh không hợp lệ');
    if (!Number.isFinite(lat) || lat < -90 || lat > 90) throw new Error('Vĩ độ không hợp lệ');
    if (!Number.isFinite(lng) || lng < -180 || lng > 180) throw new Error('Kinh độ không hợp lệ');
    if (!f.tzStr.trim()) throw new Error('Múi giờ không hợp lệ');
    return { year, month, day, hour, minute, lat, lng, tzStr: f.tzStr.trim() };
  };

  const buildInput = (f: BirthForm) => {
    const b = validateBirth(f);
    return { name: f.name.trim() || undefined, gender: f.gender, ...b, city: f.city.trim() || undefined, nation: f.nation.trim() || undefined, houseSystem: 'Placidus' as const, zodiac: 'Tropical' as const };
  };

  const clearResults = () => {
    setCharts({});
    setTimeline(null);
    setTimelineError('');
    setAiText({});
    setAiLoading({});
    setAiError({});
    setAiMeta({});
  };

  const handleEdit = () => {
    setSubmitted(false);
    setError('');
    clearResults();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNew = () => {
    setForm(DEFAULT_FORM);
    setNatalOn(true);
    setReturnOn(false);
    setReturnYear(String(new Date().getFullYear()));
    setReturnLocSame(true);
    setReturnForm({ ...DEFAULT_FORM, name: '', city: 'Hà Nội', nation: 'VN', lat: '21.0278', lng: '105.8342', tzStr: 'Asia/Ho_Chi_Minh' });
    setTransitLocSameAsReturn(true);
    setTransitForm({ ...DEFAULT_FORM, name: '', city: 'Hà Nội', nation: 'VN', lat: '21.0278', lng: '105.8342', tzStr: 'Asia/Ho_Chi_Minh' });
    setLocationQuery('Hà Nội');
    setReturnLocationQuery('Hà Nội');
    setTransitLocationQuery('Hà Nội');
    setLoading(false);
    setError('');
    setSubmitted(false);
    clearResults();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const onGenerate = async () => {
    setError('');
    const enabled: AstroChartType[] = [...(natalOn ? ['natal' as const] : []), ...(returnOn ? ['solar-return' as const] : [])];
    if (!enabled.length) { setError('Hãy bật ít nhất 1 loại lá số.'); return; }
    setLoading(true);
    clearResults();
    try {
      const base = buildInput(form);
      const next: Partial<Record<AstroChartType, AstroChartResponse>> = {};
      let srCtx: { srYear: number; returnLoc: any; transitLoc: any } | null = null;
      for (const type of enabled) {
        if (type === 'natal') {
          next.natal = await fetchAstroChart({ chartType: 'natal', input: base });
        } else {
          const ry = num(returnYear);
          if (!ry || ry < 1 || ry > 3000) throw new Error('Năm Solar Return không hợp lệ');
          const rLoc = returnLocSame ? base : buildInput(returnForm);
          const tLoc = transitLocSameAsReturn ? rLoc : buildInput(transitForm);
          srCtx = { srYear: ry, returnLoc: rLoc, transitLoc: tLoc };
          next['solar-return'] = await fetchAstroChart({
            chartType: 'solar-return',
            input: { ...base, returnYear: ry, returnLat: rLoc.lat, returnLng: rLoc.lng, returnTzStr: rLoc.tzStr, returnCity: rLoc.city, returnNation: rLoc.nation, wheel: 'single' },
          });
        }
      }
      setCharts(next);
      if (srCtx) {
        try {
          const tl = await fetchAstroTimeline({
            natal: { year: base.year, month: base.month, day: base.day, hour: base.hour, minute: base.minute, second: 0, lat: base.lat, lng: base.lng, tzStr: base.tzStr, city: base.city, nation: base.nation, name: base.name, gender: base.gender },
            srYear: srCtx.srYear,
            returnLat: srCtx.returnLoc.lat, returnLng: srCtx.returnLoc.lng, returnTzStr: srCtx.returnLoc.tzStr,
            transitLocation: { lat: srCtx.transitLoc.lat, lng: srCtx.transitLoc.lng, tzStr: srCtx.transitLoc.tzStr, city: srCtx.transitLoc.city, nation: srCtx.transitLoc.nation },
            stepDays: 3, maxOrb: 1.5, limit: 40,
          });
          setTimeline(tl);
        } catch (e: any) {
          setTimeline(null);
          setTimelineError(e?.message || 'Không thể tạo timeline SR');
        }
      }
      setSubmitted(true);
      setTimeout(() => window.scrollTo({ top: 0, behavior: 'smooth' }), 60);
    } catch (e: any) {
      setError(e?.message || 'Không thể tạo chart');
    } finally {
      setLoading(false);
    }
  };

  const exportChart = (type: AstroChartType) => {
    const chart = charts[type];
    if (!chart?.svg) return;
    const name = (chart.subject?.name || 'astro').replace(/[^\w\-]+/g, '_');
    const blob = new Blob([chart.svg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${name}-${type}${chart.meta?.returnYear ? '-' + chart.meta.returnYear : ''}.svg`;
    document.body.appendChild(a); a.click(); a.remove();
    URL.revokeObjectURL(url);
  };

  const copyInterpretation = async (type: AstroChartType) => {
    const text = aiText[type];
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove();
    }
    setCopied((s) => ({ ...s, [type]: true }));
    setTimeout(() => setCopied((s) => ({ ...s, [type]: false })), 1500);
  };

  const analyze = async (type: AstroChartType) => {
    const chart = charts[type];
    if (!chart || aiLoading[type]) return;
    setAiLoading((s) => ({ ...s, [type]: true })); setAiError((s) => ({ ...s, [type]: '' })); setAiText((s) => ({ ...s, [type]: '' })); setAiMeta((s) => ({ ...s, [type]: {} }));
    try {
      const natalChart = charts.natal;
      const payload: any = { chart, lang: 'vi' };
      if (type === 'solar-return') {
        if (natalChart) payload.natalChart = natalChart;
        if (timeline) payload.timeline = timeline;
        payload.srContext = { srYear: chart.meta.returnYear, fromDate: timeline?.fromDate, toDate: timeline?.toDate, transitLocation: timeline?.transitLocation };
      }
      const res = await fetch('/api/astro/interpret', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      if (!res.ok) { let detail = 'Không thể kết nối AI'; try { const j = await res.json(); detail = j?.detail || j?.error || detail; } catch {} throw new Error(detail); }
      const providerHeader = res.headers.get('x-interpretation-provider');
      if (providerHeader) setAiMeta((s) => ({ ...s, [type]: { ...s[type], provider: providerHeader } }));
      if (!res.body) throw new Error('Không có dữ liệu phản hồi');
      const reader = res.body.getReader(); const decoder = new TextDecoder(); let buffer = '';
      while (true) {
        const { done, value } = await reader.read(); if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n'); buffer = lines.pop() || '';
        for (const line of lines) {
          if (!line.startsWith('data: ')) continue;
          const data = line.slice(6).trim(); if (data === '[DONE]') continue;
          try {
            const json = JSON.parse(data);
            if (json?.meta) setAiMeta((s) => ({ ...s, [type]: { ...s[type], ...json.meta } }));
            if (json?.delta?.text) setAiText((s) => ({ ...s, [type]: (s[type] || '') + json.delta.text }));
          } catch {}
        }
      }
    } catch (e: any) { setAiError((s) => ({ ...s, [type]: e?.message || 'Không thể luận giải AI' })); }
    finally { setAiLoading((s) => ({ ...s, [type]: false })); }
  };



  const ChartResult = ({ type }: { type: AstroChartType }) => {
    const chart = charts[type];
    if (!chart) return null;
    const key = type;
    return (
      <section className="rounded-xl p-6 md:p-7 space-y-5" style={{ background: 'var(--bg-card)', border: '1px solid var(--bdr-med)' }}>
        <div className="pb-4 flex items-start justify-between gap-3" style={{ borderBottom: '1px solid var(--bdr)' }}>
          <div>
            <div className="text-[11px] tracking-[0.12em] mb-1" style={{ color: 'var(--tx-3)' }}>{type === 'natal' ? 'NATAL CHART' : `SOLAR RETURN ${chart.meta.returnYear || ''}`}</div>
            <h2 className="font-editorial text-[24px] font-semibold" style={{ color: 'var(--tx-0)' }}>{type === 'natal' ? 'Lá số Natal' : `Lá số Solar Return ${chart.meta.returnYear || ''}`}</h2>
            <div className="text-[12.5px] mt-1" style={{ color: 'var(--tx-2)' }}>{chart.subject.dateTimeText} · {chart.subject.locationText || chart.subject.tzStr}</div>
          </div>
          <button type="button" onClick={() => exportChart(type)} className="btn-ghost py-2 px-3 text-[12px] shrink-0"><Download size={14} /><span>Export chart</span></button>
        </div>

        <div className="rounded-xl p-3 overflow-auto" style={{ background: 'var(--bg-1)', border: '1px solid var(--bdr)' }}>
          <div className="min-w-[320px] max-w-[860px] mx-auto [&_svg]:w-full [&_svg]:h-auto" dangerouslySetInnerHTML={{ __html: chart.svg }} />
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
          <div className="rounded-lg p-4" style={{ background: 'var(--bg-1)', border: '1px solid var(--bdr)' }}>
            <div className="text-[12px] font-semibold mb-2" style={{ color: 'var(--tx-0)' }}>Hành tinh</div>
            <div className="space-y-1.5 max-h-[340px] overflow-auto pr-1">
              {chart.planets.map((p) => <div key={p.name} className="text-[12px] flex justify-between gap-2" style={{ color: 'var(--tx-1)' }}><span><b style={{ color: 'var(--tx-0)' }}>{p.name}</b> · {p.signVi} {p.degree.toFixed(2)}°</span><span style={{ color: 'var(--tx-3)' }}>H{p.house ?? '—'}{p.retrograde ? ' R' : ''}</span></div>)}
            </div>
          </div>
          <div className="rounded-lg p-4" style={{ background: 'var(--bg-1)', border: '1px solid var(--bdr)' }}>
            <div className="text-[12px] font-semibold mb-2" style={{ color: 'var(--tx-0)' }}>Nhà (Houses)</div>
            <div className="space-y-1.5 max-h-[340px] overflow-auto pr-1">
              {chart.houses.map((h) => <div key={h.house} className="text-[12px] flex justify-between gap-2" style={{ color: 'var(--tx-1)' }}><span><b style={{ color: 'var(--tx-0)' }}>House {h.house}</b> · {h.signVi}</span><span style={{ color: 'var(--tx-3)' }}>{h.degree.toFixed(2)}°</span></div>)}
            </div>
          </div>
          <div className="rounded-lg p-4" style={{ background: 'var(--bg-1)', border: '1px solid var(--bdr)' }}>
            <div className="text-[12px] font-semibold mb-2" style={{ color: 'var(--tx-0)' }}>Góc chiếu</div>
            <div className="space-y-1.5 max-h-[340px] overflow-auto pr-1">
              {chart.aspects.slice(0, 18).map((a, i) => <div key={`${a.p1}-${a.p2}-${i}`} className="text-[12px]" style={{ color: 'var(--tx-1)' }}><b style={{ color: 'var(--tx-0)' }}>{a.p1}</b> {a.type} <b style={{ color: 'var(--tx-0)' }}>{a.p2}</b> <span style={{ color: 'var(--tx-3)' }}>({aspectLabelVi(a.type)}, orb {a.orb.toFixed(2)}°)</span></div>)}
            </div>
          </div>
        </div>

        <div className="rounded-lg p-4" style={{ background: 'var(--bg-1)', border: '1px solid var(--bdr)' }}>
          <div className="flex items-center justify-between gap-3 mb-3">
            <div>
              <div className="text-[12px] font-semibold" style={{ color: 'var(--tx-0)' }}>Luận giải AI theo dữ liệu chart</div>
              <div className="text-[11.5px]" style={{ color: 'var(--tx-3)' }}>AI/rule-based chỉ dựa trên fact-pack chart, không bịa dữ liệu.</div>
              {aiMeta[key]?.provider && <div className="text-[11px] mt-1" style={{ color: aiMeta[key]?.provider === 'rule' ? 'var(--ji)' : 'var(--tx-3)' }}>Nguồn: {aiMeta[key]?.provider}{aiMeta[key]?.cacheHit ? ' · cache' : ''}{aiMeta[key]?.warning ? ` · ${aiMeta[key]?.warning}` : ''}</div>}
            </div>
            <div className="flex items-center gap-2">
              {aiText[key] && (
                <button type="button" onClick={() => copyInterpretation(type)} className="btn-ghost py-2 px-3 text-[12px]">
                  {copied[key] ? <Check size={14} /> : <Copy size={14} />}
                  <span>{copied[key] ? 'Đã copy' : 'Copy luận giải'}</span>
                </button>
              )}
              <button type="button" onClick={() => analyze(type)} disabled={!!aiLoading[key]} className="btn-primary py-2 px-3 text-[12px]">
                {aiLoading[key] ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
                <span>{aiLoading[key] ? 'Đang luận giải...' : 'Luận giải AI'}</span>
              </button>
            </div>
          </div>
          {aiError[key] && <div className="text-[12px]" style={{ color: 'var(--ji)' }}>{aiError[key]}</div>}
          {aiText[key] && <div className="rounded-lg px-4 py-3" style={{ background: 'var(--bg-0)', border: '1px solid var(--bdr)' }}><AiMarkdown text={aiText[key]} /></div>}
          {!aiText[key] && !aiError[key] && !aiLoading[key] && <div className="text-[12.5px]" style={{ color: 'var(--tx-3)' }}>Bấm "Luận giải AI" để nhận diễn giải tiếng Việt (giữ tên planet tiếng Anh).</div>}
        </div>
      </section>
    );
  };

  const hasResult = submitted && (!!charts.natal || !!charts['solar-return']);
  const activeTypes: string[] = [...(natalOn ? ['Natal'] : []), ...(returnOn ? [`Solar Return ${returnYear}`] : [])];
  const genderLabel = form.gender === 'male' ? 'Nam' : form.gender === 'female' ? 'Nữ' : 'Khác';
  const birthSummary = `${form.day}/${form.month}/${form.year} ${form.hour.padStart(2, '0')}:${form.minute.padStart(2, '0')}`;
  const locSummary = `${form.city || 'Vị trí thủ công'} · ${form.lat}, ${form.lng} · ${form.tzStr}`;

  return (
    <div className="min-h-screen flex flex-col" style={{ background: 'var(--bg-0)' }}>
      <SiteHeader />
      <main className="flex-1 mx-auto w-full max-w-[1560px] px-6 py-10 md:py-14">
        <div className="mb-8 pb-6" style={{ borderBottom: '1px solid var(--bdr)' }}>
          <p className="text-[12px] tracking-[0.18em] mb-2" style={{ color: 'var(--tx-3)' }}>05 · ASTROLOGY · NATAL & SOLAR RETURN</p>
          <h1 className="font-editorial text-[28px] md:text-[34px] font-semibold tracking-tight" style={{ color: 'var(--tx-0)' }}>Astrology Chart</h1>
          <p className="mt-2 text-[13.5px] max-w-3xl" style={{ color: 'var(--tx-2)' }}>Tạo lá số Natal và Solar Return từ dữ liệu chart thật qua Kerykeion service. Giao diện tiếng Việt, giữ tên hành tinh tiếng Anh.</p>
        </div>

        {!hasResult ? (
          <div className="max-w-[820px] mx-auto">
            <section className="rounded-xl p-6 md:p-8 space-y-5" style={{ background: 'var(--bg-card)', border: '1px solid var(--bdr-med)' }}>
              <div>
                <div className="text-[11px] tracking-[0.12em] mb-1" style={{ color: 'var(--tx-3)' }}>THÔNG TIN SINH</div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <div className="col-span-2 md:col-span-2"><label className="block text-[12px] mb-1.5" style={{ color: 'var(--tx-2)' }}>Tên (tuỳ chọn)</label><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-base text-[13px]" /></div>
                  <div className="col-span-2 md:col-span-2">
                    <label className="block text-[12px] mb-1.5" style={{ color: 'var(--tx-2)' }}>Giới tính</label>
                    <div className="grid grid-cols-3 gap-2">
                      {([['male', 'Nam'], ['female', 'Nữ'], ['other', 'Khác']] as const).map(([v, label]) => (
                        <button key={v} type="button" onClick={() => setForm((p) => ({ ...p, gender: v }))} className="py-2 rounded-lg text-[12.5px]" style={{ background: form.gender === v ? 'var(--ac-bg)' : 'var(--bg-1)', border: `1px solid ${form.gender === v ? 'var(--ac-bdr)' : 'var(--bdr)'}`, color: form.gender === v ? 'var(--ac)' : 'var(--tx-1)' }}>{label}</button>
                      ))}
                    </div>
                  </div>
                  <div><label className="block text-[12px] mb-1.5" style={{ color: 'var(--tx-2)' }}>Năm</label><input value={form.year} onChange={(e) => setForm({ ...form, year: e.target.value })} className="input-base text-[13px]" /></div>
                  <div><label className="block text-[12px] mb-1.5" style={{ color: 'var(--tx-2)' }}>Tháng</label><input value={form.month} onChange={(e) => setForm({ ...form, month: e.target.value })} className="input-base text-[13px]" /></div>
                  <div><label className="block text-[12px] mb-1.5" style={{ color: 'var(--tx-2)' }}>Ngày</label><input value={form.day} onChange={(e) => setForm({ ...form, day: e.target.value })} className="input-base text-[13px]" /></div>
                  <div className="grid grid-cols-2 gap-3 col-span-2 md:col-span-1">
                    <div><label className="block text-[12px] mb-1.5" style={{ color: 'var(--tx-2)' }}>Giờ</label><input value={form.hour} onChange={(e) => setForm({ ...form, hour: e.target.value })} className="input-base text-[13px]" /></div>
                    <div><label className="block text-[12px] mb-1.5" style={{ color: 'var(--tx-2)' }}>Phút</label><input value={form.minute} onChange={(e) => setForm({ ...form, minute: e.target.value })} className="input-base text-[13px]" /></div>
                  </div>
                </div>
              </div>

              <LocationFields f={form} setF={setForm} query={locationQuery} setQuery={setLocationQuery} onPick={applyLocation} isBirth />

              <div className="pt-2" style={{ borderTop: '1px solid var(--bdr)' }}>
                <div className="text-[11px] tracking-[0.12em] mb-2" style={{ color: 'var(--tx-3)' }}>LOẠI LÁ SỐ</div>
                <div className="flex flex-wrap gap-2">
                  <button type="button" onClick={() => setNatalOn((v) => !v)} className="px-3 py-2 rounded-lg text-[12.5px] flex items-center gap-2" style={{ background: natalOn ? 'var(--ac-bg)' : 'var(--bg-1)', border: `1px solid ${natalOn ? 'var(--ac-bdr)' : 'var(--bdr)'}`, color: natalOn ? 'var(--ac)' : 'var(--tx-1)' }}><Orbit size={14} />Natal</button>
                  <button type="button" onClick={() => setReturnOn((v) => !v)} className="px-3 py-2 rounded-lg text-[12.5px] flex items-center gap-2" style={{ background: returnOn ? 'var(--ac-bg)' : 'var(--bg-1)', border: `1px solid ${returnOn ? 'var(--ac-bdr)' : 'var(--bdr)'}`, color: returnOn ? 'var(--ac)' : 'var(--tx-1)' }}><SunMoon size={14} />Solar Return</button>
                </div>
                {returnOn && (
                  <div className="mt-3 space-y-3 rounded-lg p-3" style={{ background: 'var(--bg-1)', border: '1px solid var(--bdr)' }}>
                    <div><label className="block text-[12px] mb-1.5" style={{ color: 'var(--tx-2)' }}>Năm Solar Return</label><input value={returnYear} onChange={(e) => setReturnYear(e.target.value)} className="input-base text-[13px]" /></div>
                    <label className="flex items-center gap-2 text-[12.5px]" style={{ color: 'var(--tx-2)' }}><input type="checkbox" checked={returnLocSame} onChange={(e) => setReturnLocSame(e.target.checked)} />Dùng cùng địa điểm với nơi sinh cho điểm Solar Return</label>
                    {!returnLocSame && <LocationFields f={returnForm} setF={setReturnForm} query={returnLocationQuery} setQuery={setReturnLocationQuery} onPick={applyReturnLocation} isBirth={false} />}
                    <div className="pt-2" style={{ borderTop: '1px solid var(--bdr)' }}>
                      <div className="text-[12px] font-medium mb-1" style={{ color: 'var(--tx-1)' }}>Địa điểm tính Transit (bắt buộc)</div>
                      <div className="text-[11.5px] mb-2" style={{ color: 'var(--tx-3)' }}>Timeline bước ngoặt dùng Transit/Progression; Transit tính theo vị trí bạn đang sống trong năm đó.</div>
                      <label className="flex items-center gap-2 text-[12.5px]" style={{ color: 'var(--tx-2)' }}><input type="checkbox" checked={transitLocSameAsReturn} onChange={(e) => setTransitLocSameAsReturn(e.target.checked)} />Dùng cùng địa điểm với Solar Return</label>
                      {!transitLocSameAsReturn && <div className="mt-2"><LocationFields f={transitForm} setF={setTransitForm} query={transitLocationQuery} setQuery={setTransitLocationQuery} onPick={applyTransitLocation} isBirth={false} /></div>}
                    </div>
                  </div>
                )}
              </div>

              {error && <div className="text-[12px]" style={{ color: 'var(--ji)' }}>{error}</div>}
              <button type="button" onClick={onGenerate} disabled={loading} className="btn-primary w-full py-2.5 px-4 justify-center">
                {loading ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
                <span>{loading ? 'Đang tạo chart...' : 'Tạo lá số'}</span>
              </button>
              <div className="text-[11.5px]" style={{ color: 'var(--tx-3)' }}>Cần chạy Astro sidecar (`ASTRO_SERVICE_URL`) để tạo chart thật từ Kerykeion.</div>
            </section>
          </div>
        ) : (
          <div ref={resultRef} className="space-y-6">
            <section className="rounded-xl p-5 md:p-6" style={{ background: 'var(--bg-card)', border: '1px solid var(--bdr-med)' }}>
              <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="text-[11px] tracking-[0.12em]" style={{ color: 'var(--tx-3)' }}>THÔNG TIN LÁ SỐ</div>
                  <div className="font-editorial text-[22px] font-semibold" style={{ color: 'var(--tx-0)' }}>{form.name?.trim() || 'Lá số Astrology'}</div>
                  <div className="text-[13px]" style={{ color: 'var(--tx-1)' }}>{birthSummary} · {genderLabel} · {locSummary}</div>
                  <div className="text-[12.5px]" style={{ color: 'var(--tx-2)' }}>Loại đã tạo: {activeTypes.join(' · ')}</div>
                  {returnOn && !returnLocSame && <div className="text-[12.5px]" style={{ color: 'var(--tx-2)' }}>Địa điểm Solar Return: {returnForm.city || 'Thủ công'} · {returnForm.lat}, {returnForm.lng} · {returnForm.tzStr}</div>}
                  {returnOn && <div className="text-[12.5px]" style={{ color: 'var(--tx-2)' }}>Địa điểm Transit: {(transitLocSameAsReturn ? (returnLocSame ? form : returnForm) : transitForm).city || 'Thủ công'} · {(transitLocSameAsReturn ? (returnLocSame ? form : returnForm) : transitForm).lat}, {(transitLocSameAsReturn ? (returnLocSame ? form : returnForm) : transitForm).lng}</div>}
                </div>
                <div className="flex flex-wrap gap-2">
                  <button type="button" onClick={handleEdit} className="btn-ghost py-2 px-3 text-[12px]"><Pencil size={14} /><span>Chỉnh sửa thông tin</span></button>
                  <button type="button" onClick={handleNew} className="btn-ghost py-2 px-3 text-[12px]"><RotateCcw size={14} /><span>Tạo lá số mới</span></button>
                </div>
              </div>
            </section>
            {charts.natal && <ChartResult type="natal" />}
            {charts['solar-return'] && <ChartResult type="solar-return" />}
            {charts['solar-return'] && (
              <section className="rounded-xl p-6 md:p-7 space-y-4" style={{ background: 'var(--bg-card)', border: '1px solid var(--bdr-med)' }}>
                <div>
                  <div className="text-[11px] tracking-[0.12em] mb-1" style={{ color: 'var(--tx-3)' }}>TIMELINE BƯỚC NGOẶT</div>
                  <h3 className="font-editorial text-[20px] font-semibold" style={{ color: 'var(--tx-0)' }}>Transit & Secondary Progression</h3>
                  <div className="text-[12.5px]" style={{ color: 'var(--tx-2)' }}>{timeline ? `${timeline.fromDate.slice(0,10)} → ${timeline.toDate.slice(0,10)} · ${timeline.transitLocation.city || 'Transit location'} · ${timeline.events.length} sự kiện` : timelineError ? timelineError : 'Đang/không có timeline.'}</div>
                </div>
                {timeline?.warnings?.length ? <div className="text-[12px]" style={{ color: 'var(--ji)' }}>{timeline.warnings.join(' | ')}</div> : null}
                {timeline?.events?.length ? (
                  <div className="overflow-auto rounded-lg" style={{ border: '1px solid var(--bdr)' }}>
                    <table className="w-full text-[12px]" style={{ color: 'var(--tx-1)' }}>
                      <thead><tr style={{ background: 'var(--bg-1)' }}>
                        <th className="text-left p-2">Ngày</th><th className="text-left p-2">Loại</th><th className="text-left p-2">Sự kiện</th><th className="text-left p-2">Orb</th><th className="text-left p-2">Score</th>
                      </tr></thead>
                      <tbody>
                        {timeline.events.slice(0, 20).map((e) => (
                          <tr key={e.id} style={{ borderTop: '1px solid var(--bdr)' }}>
                            <td className="p-2">{e.date.slice(0,10)}</td>
                            <td className="p-2">{e.type === 'transit' ? 'Transit' : 'Progression'}</td>
                            <td className="p-2">{e.movingPoint} {e.aspect} natal {e.targetPoint}</td>
                            <td className="p-2">{e.orb.toFixed(2)}°</td>
                            <td className="p-2">{e.score.toFixed(2)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : <div className="text-[12.5px]" style={{ color: 'var(--tx-3)' }}>Chưa có dữ liệu timeline trong hệ thống.</div>}
              </section>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
