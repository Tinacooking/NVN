'use client';
import { useState, useEffect } from 'react';
import BirthForm from '@/components/BirthForm';
import ChartBoard from '@/components/ChartBoard';
import InsightPanel from '@/components/InsightPanel';
import { generateChart, setBrightnessSchool } from '@/lib/ziwei/algorithm';
import type { BirthInfo, ZiweiChart, Palace, Star } from '@/lib/ziwei/types';
import SiteHeader from '../../components/SiteHeader';
import StarDetailPanel from '../../components/StarDetailPanel';
import ShareModal from '../../components/ShareModal';
import { useAppPreferences } from '../../components/AppPreferencesProvider';
import {
  loadSchoolConfig,
  saveSchoolConfig,
  resetSchoolConfig,
  SCHOOL_DEFAULT_CONFIG,
  SCHOOL_OPTIONS,
  type SchoolConfig,
} from '../../lib/ziwei/school-config';
import { formToBirthInfo, searchParamsToForm } from '../../lib/ziwei/share';
import { ArrowLeft, SlidersHorizontal, Share2, RotateCcw, Clock, Trash2, Sparkles, X } from 'lucide-react';

interface FamousPreset {
  id: string;
  name: string;
  category: string;
  year: number;
  month: number;
  day: number;
  hour: number;
  gender: 'male' | 'female';
  notable: string;
}

const FAMOUS_PRESETS: FamousPreset[] = [
  { id: 'ma-yun', name: 'Mã Vân · Jack Ma', category: 'Thương mại', year: 1964, month: 9, day: 10, hour: 5, gender: 'male', notable: 'Quan Lộc phá cách tái lập, kiến tạo hệ sinh thái Internet' },
  { id: 'li-jiacheng', name: 'Lý Gia Thành · Li Ka-shing', category: 'Thương mại', year: 1928, month: 7, day: 29, hour: 3, gender: 'male', notable: 'Tài Bạch tứ hóa, Lộc Tồn thủ tài điển hình' },
  { id: 'ren-zhengfei', name: 'Nhậm Chính Phi · Ren Zhengfei', category: 'Thương mại', year: 1944, month: 10, day: 25, hour: 3, gender: 'male', notable: 'Thất Sát nhập mệnh, nghịch phong càng mạnh' },
  { id: 'steve-jobs', name: 'Steve Jobs', category: 'Công nghệ', year: 1955, month: 2, day: 24, hour: 10, gender: 'male', notable: 'Phá Quân cách tân và mỹ học hoàn hảo' },
  { id: 'ni-haixia', name: 'Nghê Hải Hạ · Ni Haixia', category: 'Học thuật', year: 1954, month: 6, day: 15, hour: 5, gender: 'male', notable: 'Tông sư truyền thừa Thiên - Nhân - Địa Kỷ' },
  { id: 'zhang-ailing', name: 'Trương Ái Linh · Eileen Chang', category: 'Văn nghệ', year: 1920, month: 9, day: 30, hour: 2, gender: 'female', notable: 'Văn Xương Văn Khúc tài tình, cách cục thanh lãnh cô cao' },
];

interface HistoryRecord {
  id: string;
  name: string;
  mainStar: string;
  wuxingJu: string;
  birthInfo: BirthInfo;
  savedAt: number;
}

const CHART_HISTORY_KEY = 'nirvaner_chart_history_v1';

function loadHistory(): HistoryRecord[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(CHART_HISTORY_KEY);
    return raw ? (JSON.parse(raw) as HistoryRecord[]) : [];
  } catch {
    return [];
  }
}

function saveHistory(birthInfo: BirthInfo, chart: ZiweiChart): void {
  if (typeof window === 'undefined') return;
  try {
    const ming = chart.palaces.find((p) => p.branch === chart.mingGongBranch);
    const mainStar = ming?.stars.filter((s) => s.type === 'major').map((s) => s.name).join('·') || 'Vô chính diệu';
    const nextRec: HistoryRecord = {
      id: `${Date.now()}`,
      name: birthInfo.name || '',
      mainStar,
      wuxingJu: chart.wuxingJuName,
      birthInfo,
      savedAt: Date.now(),
    };
    const existing = loadHistory().filter(
      (r) =>
        !(
          r.birthInfo.year === birthInfo.year &&
          r.birthInfo.month === birthInfo.month &&
          r.birthInfo.day === birthInfo.day &&
          r.birthInfo.hour === birthInfo.hour &&
          r.birthInfo.gender === birthInfo.gender
        ),
    );
    window.localStorage.setItem(CHART_HISTORY_KEY, JSON.stringify([nextRec, ...existing].slice(0, 10)));
  } catch {
    // ignore storage errors
  }
}

function deleteHistory(id: string): void {
  if (typeof window === 'undefined') return;
  try {
    const updated = loadHistory().filter((r) => r.id !== id);
    window.localStorage.setItem(CHART_HISTORY_KEY, JSON.stringify(updated));
  } catch {
    // ignore storage errors
  }
}

/**
 * Tử Vi — giữ tương thích regression test `chart-demo-layout.test.tsx`
 * (hai useState đầu tiên là chart & selectedPalace; ChartBoard sở hữu duy nhất TimeNav).
 */
export default function ChartPage() {
  const [chart, setChart] = useState<ZiweiChart | null>(null);
  const [selectedPalace, setSelectedPalace] = useState<Palace | null>(null);
  const [selectedStar, setSelectedStar] = useState<{ star: Star; palaceName: string } | null>(null);
  const [selectedSiHua, setSelectedSiHua] = useState<{ starName: string; siHua: string; view: 'mingpan' | 'daxian' | 'liunian' } | null>(null);
  const [activeBirth, setActiveBirth] = useState<BirthInfo | null>(null);
  const [schoolConfig, setSchoolConfig] = useState<SchoolConfig>(SCHOOL_DEFAULT_CONFIG);
  const [schoolOpen, setSchoolOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [history, setHistory] = useState<HistoryRecord[]>([]);
  const { edition, t } = useAppPreferences();

  const buildWithConfig = (info: BirthInfo, cfg: SchoolConfig): ZiweiChart => {
    setBrightnessSchool(cfg.brightnessSchool);
    return generateChart(info, { leapMonth: cfg.leapMonth });
  };

  const handleSubmit = (info: BirthInfo) => {
    const nextChart = buildWithConfig(info, schoolConfig);
    setActiveBirth(info);
    setChart(nextChart);
    setSelectedPalace(null);
    setSelectedStar(null);
    saveHistory(info, nextChart);
    setHistory(loadHistory());
  };

  const handleSelectFamous = (person: FamousPreset) => {
    const info: BirthInfo = {
      year: person.year,
      month: person.month,
      day: person.day,
      hour: person.hour,
      gender: person.gender,
      name: person.name,
    };
    handleSubmit(info);
  };

  const handleUpdateSchool = (patch: Partial<SchoolConfig>) => {
    const next = { ...schoolConfig, ...patch };
    setSchoolConfig(next);
    saveSchoolConfig(next);
    if (activeBirth) {
      const rebuilt = buildWithConfig(activeBirth, next);
      setChart(rebuilt);
      setSelectedPalace(null);
    }
  };

  const handleResetSchool = () => {
    resetSchoolConfig();
    setSchoolConfig(SCHOOL_DEFAULT_CONFIG);
    if (activeBirth) {
      setChart(buildWithConfig(activeBirth, SCHOOL_DEFAULT_CONFIG));
    }
  };

  // ── Chưa lập lá số: Studio nhập thông tin sinh ──
  if (!chart) {
    return (
      <div className="min-h-screen flex flex-col" style={{ background: 'var(--bg-0)' }}>
        <ClientStorageSync
          onHydrate={(cfg, hist, sharedInfo) => {
            setSchoolConfig(cfg);
            setHistory(hist);
            if (sharedInfo) {
              setBrightnessSchool(cfg.brightnessSchool);
              setActiveBirth(sharedInfo);
              setChart(generateChart(sharedInfo, { leapMonth: cfg.leapMonth }));
            }
          }}
        />
        <SiteHeader />

        <main className="flex-1 mx-auto w-full max-w-[1160px] px-6 py-10 md:py-14">
          <div className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6" style={{ borderBottom: '1px solid var(--bdr)' }}>
            <div>
              <p className="text-[12px] tracking-[0.18em] mb-2" style={{ color: 'var(--tx-3)' }}>
            01 · {t('TỬ VI ĐẨU SỐ · HỆ THỐNG NGHÊ HẢI HẠ', 'TỬ VI ĐẨU SỐ · HỆ THỐNG NGHÊ HẢI HẠ')}
          </p>
          <h1 className="font-display" style={{ fontSize: 'clamp(28px, 5vw, 46px)', fontWeight: 400, letterSpacing: '0.06em', lineHeight: 1.2, color: 'var(--t-cream)' }}>
            {t('Lập Lá Số Tử Vi Mệnh Bàn', 'Lập Lá Số Tử Vi Mệnh Bàn')}
          </h1>
          <p className="mt-4" style={{ fontSize: 14, lineHeight: 1.9, color: 'var(--t-muted)' }}>
            {t(
              'Nhập ngày giờ sinh dương lịch, hệ thống tự chuyển âm lịch, hiệu chỉnh chân thái dương và lập lá số theo hệ thống Nghê Hải Hạ. Dữ liệu an sao vận hành nội bộ.',
              'Nhập ngày giờ sinh dương lịch, hệ thống tự chuyển âm lịch, hiệu chỉnh chân thái dương và lập lá số theo hệ thống Nghê Hải Hạ. Dữ liệu an sao vận hành nội bộ.',
            )}
          </p>
            </div>
            <button
              type="button"
              onClick={() => setSchoolOpen(true)}
              className="btn-ghost self-start md:self-auto"
            >
              <SlidersHorizontal size={14} />
                <span>{t('Cấu hình Lưu phái', 'Cấu hình Lưu phái')}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px] gap-10 items-start">
            {/* Main BirthForm */}
            <div
              className="rounded-xl p-6 md:p-8"
              style={{ background: 'var(--bg-card)', border: '1px solid var(--bdr-med)' }}
            >
              <BirthForm onSubmit={handleSubmit} />
            </div>

            {/* Right Editorial Rail: History + Famous Presets */}
            <aside className="space-y-8">
              {/* Recent History */}
              {history.length > 0 && (
                <div>
                  <div className="flex items-center gap-2 text-[12px] font-medium mb-3" style={{ color: 'var(--tx-2)' }}>
                    <Clock size={13} style={{ color: 'var(--ac)' }} />
                    <span>{t('Lá số gần đây', 'Lá số gần đây')}</span>
                  </div>
                  <div className="space-y-2">
                    {history.slice(0, 4).map((rec) => (
                      <div
                        key={rec.id}
                        className="flex items-center justify-between gap-2 rounded-lg px-3.5 py-2.5 transition-colors"
                        style={{ background: 'var(--bg-1)', border: '1px solid var(--bdr)' }}
                      >
                        <button
                          type="button"
                          onClick={() => handleSubmit(rec.birthInfo)}
                          className="flex-1 text-left min-w-0"
                        >
                          <div className="text-[13px] font-medium truncate" style={{ color: 'var(--tx-0)' }}>
                            {rec.name || t('Không tên', 'Không tên')} · {rec.mainStar}
                          </div>
                          <div className="text-[11px] font-mono-tabular mt-0.5" style={{ color: 'var(--tx-3)' }}>
                            {rec.birthInfo.year}-{String(rec.birthInfo.month).padStart(2, '0')}-{String(rec.birthInfo.day).padStart(2, '0')} · {rec.wuxingJu}
                          </div>
                        </button>
                        <button
                          type="button"
                          aria-label={t('Xóa', 'Xóa')}
                          onClick={() => {
                            deleteHistory(rec.id);
                            setHistory(loadHistory());
                          }}
                          className="p-1.5 rounded opacity-50 hover:opacity-100"
                          style={{ color: 'var(--tx-2)' }}
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Famous Chart Presets */}
              <div>
                <div className="flex items-center gap-2 text-[12px] font-medium mb-3" style={{ color: 'var(--tx-2)' }}>
                  <Sparkles size={13} style={{ color: 'var(--ac)' }} />
                  <span>{t('Lá số Danh nhân mẫu (1 chạm)', 'Lá số Danh nhân mẫu (1 chạm)')}</span>
                </div>
                <div className="divide-y rounded-xl overflow-hidden" style={{ border: '1px solid var(--bdr)', background: 'var(--bg-card)' }}>
                  {FAMOUS_PRESETS.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => handleSelectFamous(p)}
                      className="w-full px-4 py-3 text-left transition-colors hover:opacity-80 flex items-center justify-between gap-3"
                      style={{ borderColor: 'var(--bdr)' }}
                    >
                      <div className="min-w-0">
                        <div className="text-[13px] font-medium truncate" style={{ color: 'var(--tx-0)' }}>
                          {p.name}
                          <span className="ml-2 text-[11px] font-normal" style={{ color: 'var(--tx-3)' }}>
                            {p.category}
                          </span>
                        </div>
                        <div className="text-[11.5px] truncate mt-0.5" style={{ color: 'var(--tx-3)' }}>
                          {p.notable}
                        </div>
                      </div>
                      <span className="text-[11px] font-mono-tabular shrink-0" style={{ color: 'var(--tx-3)' }}>
                        {p.year}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </aside>
          </div>
        </main>

        {/* School Settings Drawer */}
        {schoolOpen && (
          <SchoolSettingsDrawer
            config={schoolConfig}
            onUpdate={handleUpdateSchool}
            onReset={handleResetSchool}
            onClose={() => setSchoolOpen(false)}
          />
        )}
      </div>
    );
  }

  // ── Đã lập lá số: Không gian làm việc 12 cung + Luận giải ──
  const mingPalace = chart.palaces.find((p) => p.branch === chart.mingGongBranch);
              const mingMainStars = mingPalace?.stars.filter((s) => s.type === 'major').map((s) => s.name).join(' · ') || 'Vô chính diệu';

  return (
    <div className="min-h-screen flex flex-col" style={{ background: 'var(--bg-0)' }}>
      <SiteHeader />

      <main className="flex-1 mx-auto w-full max-w-[1360px] px-4 sm:px-6 py-6">
        {/* Clean Editorial Chart Toolbar */}
        <div
          className="mb-5 flex flex-wrap items-center justify-between gap-3 pb-4"
          style={{ borderBottom: '1px solid var(--bdr)' }}
        >
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => { setChart(null); setSelectedPalace(null); setSelectedStar(null); }}
              className="btn-ghost py-1.5 px-3 text-[12.5px]"
            >
              <ArrowLeft size={13} />
                        <span>{t('Lập lá mới', 'Lập lá mới')}</span>
            </button>

            <div className="h-4 w-px hidden sm:block" style={{ background: 'var(--bdr-med)' }} />

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[12.5px]" style={{ color: 'var(--tx-2)' }}>
              {chart.birthInfo.name && (
                <strong style={{ color: 'var(--tx-0)' }}>{chart.birthInfo.name}</strong>
              )}
              <span>{chart.yinYangGender}</span>
              <span aria-hidden="true">·</span>
              <span style={{ color: 'var(--ac)', fontWeight: 500 }}>{chart.wuxingJuName}</span>
              <span aria-hidden="true">·</span>
                        <span>{t('Mệnh', 'Mệnh')} {mingMainStars}</span>
              {chart.lunarInfo.fourPillars && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-tabular text-[12px]" style={{ color: 'var(--tx-3)' }}>
                    {chart.lunarInfo.fourPillars.join(' ')}
                  </span>
                </>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            {(edition === 'pro' || true) && (
              <button
                type="button"
                onClick={() => setSchoolOpen(true)}
                className="btn-ghost py-1.5 px-3 text-[12px]"
              >
                <SlidersHorizontal size={13} />
                        <span>{t('Lưu phái', 'Lưu phái')}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setShareOpen(true)}
              className="btn-primary py-1.5 px-3.5 text-[12px]"
            >
              <Share2 size={13} />
                        <span>{t('Chia sẻ / Xuất ảnh', 'Chia sẻ / Xuất ảnh')}</span>
            </button>
          </div>
        </div>

        {/* Main 2-Column Workspace (ChartBoard + InsightPanel) */}
        <div
          className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,410px)]"
          style={{ gap: 20, alignItems: 'start' }}
        >
          <div className="min-w-0">
            <ChartBoard
              chart={chart}
              onPalaceSelect={setSelectedPalace}
              onStarSelect={(star, palace) => setSelectedStar({ star, palaceName: palace.name })}
              onSiHuaClick={(starName, siHua, view) => setSelectedSiHua({ starName, siHua, view })}
            />
            <p className="mt-2.5 text-[11.5px]" style={{ color: 'var(--tx-3)' }}>
                    {t(
                      'Gợi ý: Nhấp cung để làm nổi bật Tam Phương Tứ Chính và đọc luận giải tại cung đó; nhấp tên chủ tinh để mở bảng chi tiết sao.',
                      'Gợi ý: Nhấp cung để làm nổi bật Tam Phương Tứ Chính và đọc luận giải tại cung đó; nhấp tên chủ tinh để mở bảng chi tiết sao.',
                    )}
            </p>
          </div>

          <InsightPanel
            key={`${chart.birthInfo.year}-${chart.birthInfo.month}-${chart.birthInfo.day}-${chart.birthInfo.hour}-${chart.birthInfo.gender}-${schoolConfig.brightnessSchool}-${schoolConfig.leapMonth}`}
            chart={chart}
            selectedPalace={selectedPalace}
            selectedSiHua={selectedSiHua}
          />
        </div>
      </main>

      {/* Star Detail Slide-Over Panel */}
      <StarDetailPanel
        star={selectedStar?.star ?? null}
        palaceName={selectedStar?.palaceName}
        onClose={() => setSelectedStar(null)}
      />

      {/* Share & Export Modal */}
      <ShareModal
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        shareUrl={typeof window !== 'undefined' ? window.location.href : ''}
        chart={chart}
        birth={{
          year: String(chart.birthInfo.origInput?.year ?? chart.birthInfo.year),
          month: String(chart.birthInfo.origInput?.month ?? chart.birthInfo.month),
          day: String(chart.birthInfo.origInput?.day ?? chart.birthInfo.day),
          hour: String(chart.birthInfo.origInput?.clockHour ?? chart.birthInfo.hour),
          minute: String(chart.birthInfo.origInput?.clockMinute ?? 0),
          gender: chart.birthInfo.gender,
          city: chart.birthInfo.city,
        }}
                    highlight={`${chart.wuxingJuName} · Mệnh Cung ${mingMainStars}`}
      />

      {/* School Settings Drawer */}
      {schoolOpen && (
        <SchoolSettingsDrawer
          config={schoolConfig}
          onUpdate={handleUpdateSchool}
          onReset={handleResetSchool}
          onClose={() => setSchoolOpen(false)}
        />
      )}
    </div>
  );
}

function ClientStorageSync({
  onHydrate,
}: {
  onHydrate: (cfg: SchoolConfig, hist: HistoryRecord[], sharedInfo: BirthInfo | null) => void;
}) {
  useEffect(() => {
    const cfg = loadSchoolConfig();
    const hist = loadHistory();
    let sharedInfo: BirthInfo | null = null;
    if (typeof window !== 'undefined' && window.location.search) {
      const parsed = searchParamsToForm(new URLSearchParams(window.location.search));
      if (parsed && parsed.year && parsed.month && parsed.day) {
        sharedInfo = formToBirthInfo({
          name: parsed.name ?? '',
          year: parsed.year,
          month: parsed.month,
          day: parsed.day,
          clockHour: parsed.clockHour ?? '8',
          clockMinute: parsed.clockMinute ?? '0',
          unknownTime: parsed.unknownTime ?? false,
          province: parsed.province ?? '',
          city: parsed.city ?? '',
          longitude: parsed.longitude ?? 105.8342,
          utcOffsetMinutes: parsed.utcOffsetMinutes ?? 420,
          gender: parsed.gender ?? 'male',
        });
      }
    }
    onHydrate(cfg, hist, sharedInfo);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return null;
}

function SchoolSettingsDrawer({
  config,
  onUpdate,
  onReset,
  onClose,
}: {
  config: SchoolConfig;
  onUpdate: (patch: Partial<SchoolConfig>) => void;
  onReset: () => void;
  onClose: () => void;
}) {
  const { t } = useAppPreferences();
  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      style={{ background: 'rgba(10,10,10,0.45)', backdropFilter: 'blur(3px)' }}
      onClick={onClose}
    >
      <div
        className="w-full max-w-md h-full overflow-y-auto p-6 flex flex-col gap-6"
        style={{ background: 'var(--bg-0)', borderLeft: '1px solid var(--bdr-med)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-4" style={{ borderBottom: '1px solid var(--bdr)' }}>
          <div>
            <h2 className="text-[16px] font-semibold" style={{ color: 'var(--tx-0)' }}>
                  {t('Cấu hình Lưu phái An sao', 'Cấu hình Lưu phái An sao')}
                </h2>
                <p className="mt-1" style={{ fontSize: 12, color: 'var(--t-muted)' }}>
                  {t('Áp dụng ngay lập tức khi thay đổi', 'Áp dụng ngay lập tức khi thay đổi')}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="flex h-8 w-8 items-center justify-center rounded-lg"
                aria-label={t('Đóng', 'Đóng')}
                style={{ border: '1px solid var(--bdr)', color: 'var(--tx-1)' }}
              >
                <X size={15} />
              </button>
        </div>

        {/* Brightness School */}
        <div>
          <div className="text-[12.5px] font-medium mb-2.5" style={{ color: 'var(--tx-0)' }}>
                {t('Bảng Miếu Vượng Chính Tinh', 'Bảng Miếu Vượng Chính Tinh')}
          </div>
          <div className="space-y-2">
            {SCHOOL_OPTIONS.brightnessSchool.map((opt) => {
              const active = config.brightnessSchool === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onUpdate({ brightnessSchool: opt.value as SchoolConfig['brightnessSchool'] })}
                  className="w-full rounded-lg px-3.5 py-2.5 text-left transition-colors"
                  style={{
                    background: active ? 'var(--ac-bg)' : 'var(--bg-1)',
                    border: `1px solid ${active ? 'var(--ac-bdr)' : 'var(--bdr)'}`,
                  }}
                >
                  <div className="text-[13px] font-medium" style={{ color: active ? 'var(--ac)' : 'var(--tx-0)' }}>
                    {opt.label}
                  </div>
                  {opt.desc && (
                    <div className="text-[11.5px] mt-0.5" style={{ color: 'var(--tx-3)' }}>
                      {opt.desc}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Leap Month Policy */}
        <div>
          <div className="text-[12.5px] font-medium mb-2.5" style={{ color: 'var(--tx-0)' }}>
                {t('Quy tắc Tháng Nhuận', 'Quy tắc Tháng Nhuận')}
          </div>
          <div className="space-y-2">
            {SCHOOL_OPTIONS.leapMonth.map((opt) => {
              const active = config.leapMonth === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onUpdate({ leapMonth: opt.value as SchoolConfig['leapMonth'] })}
                  className="w-full rounded-lg px-3.5 py-2.5 text-left transition-colors"
                  style={{
                    background: active ? 'var(--ac-bg)' : 'var(--bg-1)',
                    border: `1px solid ${active ? 'var(--ac-bdr)' : 'var(--bdr)'}`,
                  }}
                >
                  <div className="text-[13px] font-medium" style={{ color: active ? 'var(--ac)' : 'var(--tx-0)' }}>
                    {opt.label}
                  </div>
                  {opt.desc && (
                    <div className="text-[11.5px] mt-0.5" style={{ color: 'var(--tx-3)' }}>
                      {opt.desc}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-auto pt-4 flex items-center justify-between gap-3" style={{ borderTop: '1px solid var(--bdr)' }}>
          <button type="button" onClick={onReset} className="btn-ghost text-[12px] py-2 px-3">
            <RotateCcw size={13} />
                <span>{t('Khôi phục mặc định', 'Khôi phục mặc định')}</span>
              </button>
              <button type="button" className="btn-gold rounded-full px-5 py-2 text-sm" onClick={onClose}>
                {t('Hoàn tất', 'Hoàn tất')}
              </button>
        </div>
      </div>
    </div>
  );
}
