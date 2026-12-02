'use client';
import { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { BirthInfo } from '@/lib/ziwei/types';
import { SHICHEN } from '@/lib/ziwei/constants';
import { useTheme } from '@/components/ThemeProvider';
import { PROVINCES, findLocation } from '@/lib/ziwei/cities';
import { formToBirthInfo, formToTrueSolarTime } from '@/lib/ziwei/share';
import { useAppPreferences } from './AppPreferencesProvider';

export interface BirthFormState {
  name: string;
  year: string;
  month: string;
  day: string;
  clockHour: string;
  clockMinute: string;
  unknownTime: boolean;
  province: string;
  city: string;
  longitude: number;
  utcOffsetMinutes: number;
  gender: 'male' | 'female';
}

interface BirthFormProps {
  onSubmit: (info: BirthInfo) => void;
  loading?: boolean;
  initialData?: Partial<BirthFormState>;
  onFormSave?: (data: BirthFormState) => void;
  /** Ẩn nút lập lá số nội bộ (trường hợp hợp bàn do cha điều phối) */
  hideSubmit?: boolean;
}

const SHICHEN_NAMES = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];

/** Kiểm tra ngày hợp lệ */
function isValidDate(y: number, m: number, d: number): boolean {
  if (!y || !m || !d) return false;
  const date = new Date(y, m - 1, d);
  return date.getFullYear() === y && date.getMonth() === m - 1 && date.getDate() === d;
}

export default function BirthForm({ onSubmit, loading, initialData, onFormSave, hideSubmit }: BirthFormProps) {
  const { theme } = useTheme();
  const { t } = useAppPreferences();
  const isDark = theme === 'dark';

  const [form, setForm] = useState<BirthFormState>({
    name: initialData?.name ?? '',
    year: initialData?.year ?? '',
    month: initialData?.month ?? '',
    day: initialData?.day ?? '',
    clockHour: initialData?.clockHour ?? '8',
    clockMinute: initialData?.clockMinute ?? '0',
    unknownTime: initialData?.unknownTime ?? false,
    province: initialData?.province ?? '',
    city: initialData?.city ?? '',
    longitude: initialData?.longitude ?? 105.8342,
    utcOffsetMinutes: initialData?.utcOffsetMinutes ?? 420,
    gender: initialData?.gender ?? 'male',
  });

  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [submitAttempted, setSubmitAttempted] = useState(false);

  // Đồng bộ form lên component cha theo thời gian thực
  useEffect(() => {
    onFormSave?.({ ...form });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form]);

  const cityList = useMemo(() => {
    const prov = PROVINCES.find(p => p.name === form.province);
    return prov ? prov.cities : [];
  }, [form.province]);

  const solarTime = formToTrueSolarTime(form);
  const branch = form.unknownTime ? 0 : solarTime.branch;
  const offsetMin = Math.round(solarTime.totalCorrectionMinutes);
  const shichenInfo = SHICHEN[branch];

  // ─── Kiểm tra ───────────────────────────────────────────
  const y = parseInt(form.year) || 0;
  const m = parseInt(form.month) || 0;
  const d = parseInt(form.day) || 0;

  const errors = {
    year: !form.year ? 'Vui lòng chọn năm sinh'
       : y < 1900 || y > 2026 ? 'Năm sinh: 1900–2026'
      : '',
    month: !form.month ? 'Vui lòng chọn tháng' : '',
    day: !form.day ? 'Vui lòng chọn ngày'
      : form.year && form.month && !isValidDate(y, m, d) ? `Tháng ${m} không có ngày ${d}`
      : '',
  };
  const hasError = Object.values(errors).some(Boolean);

  // ─── Mức hoàn thành (progress) ──────────────────────────
  const steps = [
    !!form.year && !!form.month && !!form.day && !errors.year && !errors.month && !errors.day,
    !!form.province && !!form.city,
    form.unknownTime || (!!form.clockHour && !!form.clockMinute),
    true, // giới tính có mặc định
  ];
  const completedSteps = steps.filter(Boolean).length;

  // ─── Summary chip： ───────────────────
  const showSummary = steps[0] && steps[2] && !hasError;
  const summaryText = showSummary
    ? [
        `${d}/${m}/${y}`,
        form.city || (form.province ? form.province : ''),
        form.unknownTime ? 'Giờ không rõ' : `Giờ ${SHICHEN_NAMES[branch]}`,
        form.gender === 'male' ? 'Nam' : 'Nữ',
      ].filter(Boolean).join(' · ')
    : '';

  const handleProvince = (prov: string) => {
    const selected = findLocation(prov);
    setForm({
      ...form,
      province: selected?.province ?? prov,
      city: selected?.city ?? '',
      longitude: selected?.longitude ?? form.longitude,
      utcOffsetMinutes: selected?.utcOffsetMinutes ?? 420,
    });
  };

  const handleCity = (cityName: string) => {
    const selected = findLocation(form.province, cityName);
    setForm({
      ...form,
      city: selected?.city ?? cityName,
      longitude: selected?.longitude ?? form.longitude,
      utcOffsetMinutes: selected?.utcOffsetMinutes ?? 420,
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitAttempted(true);
    setTouched({ year: true, month: true, day: true });
    if (hasError) return;
    onFormSave?.({ ...form });
    // Dùng chung chuyển đổi từ lib/ziwei/share.ts: xử lý Tý muộn đổi ngày (23:00–23:59 tính ngày hôm sau).
    // Không tự ghép BirthInfo ở đây để tránh lệch quy tắc Tý muộn giữa /chart và /heming.
    onSubmit(formToBirthInfo(form));
  };

  // ─── Gallery Design Tokens ────────────────────────────────
  const bg = 'transparent';
  const border = 'transparent';
  const labelClr = 'var(--tx-2)';
  const inputBg = 'var(--bg-card)';
  const inputBorder = 'var(--bdr-med)';
  const inputClr = 'var(--tx-0)';
  const focusBorder = 'var(--tx-0)';
  const errorClr = isDark ? '#f87171' : '#dc2626';
  const panelBg = 'var(--bg-1)';
  const panelBorder = 'var(--bdr)';
  const goldText = 'var(--ac)';
  const summaryBg = 'var(--ac-bg)';
  const summaryBorder = 'var(--ac-bdr)';
  const summaryClr = 'var(--tx-0)';

  const inputStyle = {
    background: inputBg,
    border: `1px solid ${inputBorder}`,
    color: inputClr,
    borderRadius: '10px',
    padding: '10px 12px',
    fontSize: '13.5px',
    width: '100%',
    outline: 'none',
    transition: 'border-color 0.2s',
  } as React.CSSProperties;

  const errorInputStyle = { ...inputStyle, borderColor: errorClr };

  function FieldError({ msg }: { msg: string }) {
    return (
      <AnimatePresence>
        {msg && (
          <motion.p
            initial={{ opacity: 0, y: -4, height: 0 }}
            animate={{ opacity: 1, y: 0, height: 'auto' }}
            exit={{ opacity: 0, y: -4, height: 0 }}
            transition={{ duration: 0.18 }}
            style={{ color: errorClr, fontSize: '11px', marginTop: '4px' }}
          >
            ✕ {msg}
          </motion.p>
        )}
      </AnimatePresence>
    );
  }

  const showErr = (field: string) => touched[field] || submitAttempted;

  return (
    <motion.form
      onSubmit={handleSubmit}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      style={{ background: bg, border: `1px solid ${border}` }}
    >
      {/* Tiêu đề */}
      <h3 style={{ color: 'var(--tx-2)', fontSize: '12px', letterSpacing: '0.2em', textAlign: 'center', marginBottom: '18px', fontWeight: 600 }}>
        {t('NHẬP THÔNG TIN NGÀY GIỜ SINH', 'NHẬP THÔNG TIN NGÀY GIỜ SINH')}
      </h3>

      {/* ── Thanh tiến độ ── */}
      <div style={{ display: 'flex', gap: '4px', marginBottom: '20px' }}>
        {steps.map((done, i) => (
          <motion.div
            key={i}
            animate={{ background: done ? 'var(--tx-0)' : 'var(--bdr-med)' }}
            transition={{ duration: 0.3 }}
            style={{ flex: 1, height: '2px', borderRadius: '2px' }}
          />
        ))}
      </div>

      {/* ── Họ tên ── */}
      <div style={{ marginBottom: '16px' }}>
        <label style={{ display: 'block', fontSize: '12px', color: labelClr, marginBottom: '6px', fontWeight: 500 }}>
          {t('Họ tên (tuỳ chọn)', 'Họ tên (tuỳ chọn)')}
        </label>
        <input
          type="text"
          placeholder={t('Nhập tên hoặc biệt danh', 'Nhập tên hoặc biệt danh')}
          value={form.name}
          onChange={e => setForm({ ...form, name: e.target.value })}
          style={inputStyle}
          onFocus={e => { e.target.style.borderColor = focusBorder; }}
          onBlur={e => { e.target.style.borderColor = inputBorder; }}
        />
      </div>

      {/* ── Ngày sinh ── */}
      <div style={{ marginBottom: '16px' }}>
        <label style={{ display: 'block', fontSize: '12px', color: labelClr, marginBottom: '6px', fontWeight: 500 }}>
          {t('Ngày sinh (Dương lịch)', 'Ngày sinh (Dương lịch)')}
        </label>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px' }}>
          <div>
            <select
              value={form.year}
              onChange={e => { setForm({ ...form, year: e.target.value }); setTouched(t => ({ ...t, year: true })); }}
              style={showErr('year') && errors.year ? errorInputStyle : inputStyle}
              required
            >
              <option value="">{t('Năm', 'Năm')}</option>
              {Array.from({ length: 127 }, (_, i) => 2026 - i).map(yr => (
                <option key={yr} value={String(yr)}>{yr}</option>
              ))}
            </select>
            <FieldError msg={showErr('year') ? errors.year : ''} />
          </div>
          <div>
            <select
              value={form.month}
              onChange={e => { setForm({ ...form, month: e.target.value }); setTouched(t => ({ ...t, month: true })); }}
              style={showErr('month') && errors.month ? errorInputStyle : inputStyle}
              required
            >
              <option value="">{t('Tháng', 'Tháng')}</option>
              {Array.from({ length: 12 }, (_, i) => i + 1).map(mo => (
                <option key={mo} value={String(mo)}>{mo} tháng</option>
              ))}
            </select>
            <FieldError msg={showErr('month') ? errors.month : ''} />
          </div>
          <div>
            <select
              value={form.day}
              onChange={e => { setForm({ ...form, day: e.target.value }); setTouched(t => ({ ...t, day: true })); }}
              style={showErr('day') && errors.day ? errorInputStyle : inputStyle}
              required
            >
              <option value="">{t('Ngày', 'Ngày')}</option>
              {Array.from({ length: 31 }, (_, i) => i + 1).map(dy => (
                <option key={dy} value={String(dy)}>{dy} ngày</option>
              ))}
            </select>
            <FieldError msg={showErr('day') ? errors.day : ''} />
          </div>
        </div>
      </div>

      {/* ── Nơi sinh ── */}
      <div style={{ marginBottom: '16px' }}>
        <label style={{ display: 'block', fontSize: '12px', color: labelClr, marginBottom: '6px', fontWeight: 500 }}>
          {t('Nơi sinh (hiệu chỉnh Giờ Mặt Trời Thực)', 'Nơi sinh (hiệu chỉnh Giờ Mặt Trời Thực)')}
        </label>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
          <select
            value={form.province}
            onChange={e => handleProvince(e.target.value)}
            style={inputStyle}
            onFocus={e => { e.target.style.borderColor = focusBorder; }}
            onBlur={e => { e.target.style.borderColor = inputBorder; }}
          >
            <option value="">{t('Tỉnh / Thành phố', 'Tỉnh / Thành phố')}</option>
            {PROVINCES.map(p => (
              <option key={p.name} value={p.name}>{p.name}</option>
            ))}
          </select>
          <select
            value={form.city}
            onChange={e => handleCity(e.target.value)}
            disabled={!form.province}
            style={{ ...inputStyle, opacity: form.province ? 1 : 0.45 }}
            onFocus={e => { e.target.style.borderColor = focusBorder; }}
            onBlur={e => { e.target.style.borderColor = inputBorder; }}
          >
            <option value="">{form.province ? t('Khu vực / Thành phố', 'Khu vực / Thành phố') : t('Chọn tỉnh trước', 'Chọn tỉnh trước')}</option>
            {cityList.map(c => (
              <option key={c.name} value={c.name}>{c.name}</option>
            ))}
          </select>
        </div>
        <AnimatePresence mode="wait">
          {form.province ? (
            <motion.p
              key="location-info"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              style={{ fontSize: '11px', color: 'var(--tx-2)', marginTop: '5px' }}
            >
              {(form.city || form.province) + ` · Kinh độ ${form.longitude.toFixed(2)}°E · Múi giờ UTC+7 · Hiệu chỉnh ${offsetMin > 0 ? '+' : ''}${offsetMin} phút${solarTime.dateValid ? ' (gồm phương trình thời gian)' : ''}`}
            </motion.p>
          ) : (
            <motion.p
              key="location-hint"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              style={{ fontSize: '11px', color: 'var(--tx-3)', marginTop: '5px' }}
            >
              {t('* Khuyên chọn địa điểm sinh để tự động tính Giờ Mặt Trời Thực.', '* Khuyên chọn địa điểm sinh để tự động tính Giờ Mặt Trời Thực.')}
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      {/* ── Giờ sinh ── */}
      <div style={{ marginBottom: '16px' }}>
        <label style={{ display: 'block', fontSize: '12px', color: labelClr, marginBottom: '6px', fontWeight: 500 }}>
          {t('Giờ sinh (Giờ đồng hồ)', 'Giờ sinh (Giờ đồng hồ)')}
        </label>
        <div style={{ borderRadius: '14px', padding: '12px', background: panelBg, border: `1px solid ${panelBorder}`, opacity: form.unknownTime ? 0.45 : 1, pointerEvents: form.unknownTime ? 'none' : 'auto', transition: 'opacity 0.2s' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '8px' }}>
            <select
              value={form.clockHour}
              onChange={e => setForm({ ...form, clockHour: e.target.value })}
              style={inputStyle}
            >
              {Array.from({ length: 24 }, (_, i) => i).map(h => (
                <option key={h} value={String(h)}>{h.toString().padStart(2, '0')} giờ</option>
              ))}
            </select>
            <select
              value={form.clockMinute}
              onChange={e => setForm({ ...form, clockMinute: e.target.value })}
              style={inputStyle}
            >
              {Array.from({ length: 60 }, (_, i) => i).map(min => (
                <option key={min} value={String(min)}>{min.toString().padStart(2, '0')} phút</option>
              ))}
            </select>
          </div>
          <div style={{ textAlign: 'center', padding: '4px 0' }}>
            <span style={{ fontSize: '11px', color: 'var(--tx-3)' }}>{t('Giờ Mặt Trời Thực → ', 'Giờ Mặt Trời Thực → ')}</span>
            <span style={{ fontSize: '15px', color: goldText, fontWeight: 600, letterSpacing: '0.08em' }}>
              Giờ {SHICHEN_NAMES[branch]}
            </span>
            {shichenInfo && (
              <span style={{ fontSize: '11px', color: 'var(--tx-3)', marginLeft: '4px' }}>
                （{shichenInfo.range}）
              </span>
            )}
          </div>
        </div>
        <label style={{ display: 'flex', alignItems: 'center', gap: '7px', marginTop: '8px', cursor: 'pointer' }}>
          <input
            type="checkbox"
            checked={form.unknownTime}
            onChange={e => setForm({ ...form, unknownTime: e.target.checked })}
            style={{ width: '14px', height: '14px', borderRadius: '4px', cursor: 'pointer' }}
          />
          <span style={{ fontSize: '11px', color: 'var(--tx-3)' }}>
            {t('Không rõ giờ sinh (tạm lấy giờ Tý 23:00–01:00)', 'Không rõ giờ sinh (tạm lấy giờ Tý 23:00–01:00)')}
          </span>
        </label>
      </div>

      {/* ── Giới tính ── */}
      <div style={{ marginBottom: '20px' }}>
        <label style={{ display: 'block', fontSize: '12px', color: labelClr, marginBottom: '6px', fontWeight: 500 }}>
          {t('Giới tính', 'Giới tính')}
        </label>
        <div style={{ display: 'flex', gap: '10px' }}>
          {(['male', 'female'] as const).map(g => {
            const active = form.gender === g;
            const isMale = g === 'male';
            return (
              <motion.button
                key={g}
                type="button"
                onClick={() => setForm({ ...form, gender: g })}
                whileTap={{ scale: 0.97 }}
                style={{
                  flex: 1,
                  padding: '10px',
                  borderRadius: '10px',
                  fontSize: '13px',
                  fontWeight: active ? 600 : 400,
                  border: `1px solid ${active ? 'var(--tx-0)' : inputBorder}`,
                  background: active ? 'var(--tx-0)' : inputBg,
                  color: active ? 'var(--bg-0)' : 'var(--tx-2)',
                  transition: 'all 0.2s',
                  cursor: 'pointer',
                }}
              >
                {isMale ? t('♂ Nam', '♂ Nam') : t('♀ Nữ', '♀ Nữ')}
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* ── Chip xác nhận ── */}
      <AnimatePresence>
        {showSummary && (
          <motion.div
            initial={{ opacity: 0, y: -8, height: 0, marginBottom: 0 }}
            animate={{ opacity: 1, y: 0, height: 'auto', marginBottom: 12 }}
            exit={{ opacity: 0, y: -8, height: 0, marginBottom: 0 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
          >
            <div style={{
              background: summaryBg,
              border: `1px solid ${summaryBorder}`,
              borderRadius: '10px',
              padding: '9px 14px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
            }}>
              <span style={{ fontSize: '12px', color: 'var(--ac)' }}>✓</span>
              <span style={{ fontSize: '12px', color: summaryClr, flex: 1 }}>
                {summaryText}
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Nút gửi ── */}
      {!hideSubmit && <motion.button
        type="submit"
        disabled={loading}
        whileHover={loading ? {} : { scale: 1.005 }}
        whileTap={loading ? {} : { scale: 0.985 }}
        className="btn-primary"
        style={{
          width: '100%',
          padding: '13px',
          borderRadius: '10px',
          fontSize: '13.5px',
          fontWeight: 600,
          letterSpacing: '0.06em',
          cursor: loading ? 'not-allowed' : 'pointer',
          opacity: loading ? 0.6 : 1,
        }}
      >
        {loading ? (
          <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
            <motion.span
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
              style={{ display: 'inline-block', width: '12px', height: '12px', border: '2px solid currentColor', borderTopColor: 'transparent', borderRadius: '50%' }}
            />
            {t('Đang an sao lập lá số…', 'Đang an sao lập lá số…')}
          </span>
        ) : t('Lập Lá Số Tử Vi Ngay', 'Lập Lá Số Tử Vi Ngay')}
      </motion.button>}
    </motion.form>
  );
}
