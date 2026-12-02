import type { Palace, ZiweiChart } from '@/lib/ziwei/types';
import { detectPatterns } from '@/lib/ziwei/patterns';
import { STAR_DESCRIPTIONS, STEMS, BRANCHES } from '@/lib/ziwei/constants';
import { STAR_IN_FUQI_GU } from '@/lib/ziwei/heming-knowledge';
import type { HemingRequest, InterpretationRequest } from './types';

type Lang = 'vi' | 'zh';
const SIHUA_VI: Record<string, string> = { 'Lộc': 'Lộc', 'Quyền': 'Quyền', 'Khoa': 'Khoa', 'Kỵ': 'Kỵ', '禄': 'Lộc', '权': 'Quyền', '科': 'Khoa', '忌': 'Kỵ' };

function findPalace(chart: ZiweiChart, ...keywords: string[]): Palace | undefined {
  return chart.palaces.find((p) => keywords.some((k) => p.name.includes(k)));
}
function getEffectiveMajors(chart: ZiweiChart, palace?: Palace) {
  if (!palace) return { names: [] as string[], borrowed: false };
  const direct = (palace.stars ?? []).filter((s) => s.type === 'major').map((s) => s.name);
  if (direct.length > 0) return { names: direct, borrowed: false };
  const opp = chart.palaces.find((p) => p.branch === (palace.branch + 6) % 12);
  const oppMajors = opp ? (opp.stars ?? []).filter((s) => s.type === 'major').map((s) => s.name) : [];
  return { names: oppMajors, borrowed: true };
}
function fmtStars(palace: Palace | undefined, lang: Lang): string {
  if (!palace) return 'Không có dữ liệu';
  const stars = palace.stars ?? [];
  const majors = stars.filter((s) => s.type === 'major').map((s) => `${s.name}${s.brightnessRaw ? `(${s.brightnessRaw})` : ''}${s.siHua ? `[Hóa ${SIHUA_VI[s.siHua] || s.siHua}]` : ''}`);
  const luckies = stars.filter((s) => s.type === 'lucky').map((s) => s.name);
  const shas = stars.filter((s) => s.type === 'sha').map((s) => s.name);
  const parts: string[] = [];
  parts.push(majors.length ? `Chính tinh: ${majors.join(' · ')}` : 'Chính tinh: Vô Chính Diệu (tham chiếu đối cung)');
  if (luckies.length) parts.push(`Cát tinh: ${luckies.join(' · ')}`);
  if (shas.length) parts.push(`Sát tinh: ${shas.join(' · ')}`);
  return parts.join('; ');
}
function safePatterns(chart: ZiweiChart) {
  try { if (!Array.isArray(chart.palaces) || chart.palaces.length < 12) return []; return detectPatterns(chart); } catch { return []; }
}

export function renderInterpretation(input: InterpretationRequest): string {
  const { chart, messages = [] } = input;
  const prompt = [...messages].reverse().find((m) => m.role === 'user')?.content ?? input.question ?? '';
  const ming = chart.palaces.find((p) => p.branch === chart.mingGongBranch) ?? findPalace(chart, 'Mệnh');
  const fuqi = findPalace(chart, 'Phu Thê');
  const quanloc = findPalace(chart, 'Quan Lộc');
  const taibach = findPalace(chart, 'Tài Bạch');
  const tatch = findPalace(chart, 'Tật Ách');
  const dientrach = findPalace(chart, 'Điền Trạch');
  const thiendi = findPalace(chart, 'Thiên Di');
  const phucduc = findPalace(chart, 'Phúc Đức');
  const daXians = Array.isArray(chart.daXians) ? chart.daXians : [];
  const currentDx = daXians[chart.currentDaXianIndex ?? 0];
  const patterns = safePatterns(chart);
  const { names: mingMajors, borrowed: mingBorrowed } = getEffectiveMajors(chart, ming);
  const primaryStar = mingMajors[0] ?? 'Tử Vi';
  const primaryDesc = STAR_DESCRIPTIONS[primaryStar] ?? 'Chính tinh có đặc tính riêng, cần luận cùng Tam Phương Tứ Chính.';

  const q = prompt.toLowerCase();
  const isLove = /tình|hôn nhân|phu thê/.test(q);
  const isCareer = /sự nghiệp|quan lộc|công việc/.test(q);
  const isWealth = /tài|tiền|wealth|tài lộc|tài bạch/.test(q);
  const isHealth = /sức khỏe|tật ách|health/.test(q);
  const isPersonality = /tính cách|nhân cách/.test(q);
  const isSinglePalace = /【.+】/.test(prompt);

  if (isSinglePalace) {
    const match = prompt.match(/【(.+?)】/);
    const palaceName = match?.[1] ?? 'Mệnh Cung';
    const target = chart.palaces.find((p) => p.name === palaceName) ?? ming;
    const opp = target ? chart.palaces.find((p) => p.branch === (target.branch + 6) % 12) : undefined;
    const { names, borrowed } = getEffectiveMajors(chart, target);
    return [
      `**【${palaceName}】**`,
      `Vị trí: **${target ? `${STEMS[target.stem]}${BRANCHES[target.branch]}` : ''}**. ${fmtStars(target, 'vi')}.`,
      borrowed && opp ? `Cung vô chính diệu, mượn đối cung **${opp.name}** (${names.join(' · ') || '—'}).` : '',
      '',
      '**【Luận chính tinh】**',
      names.length ? names.map((n) => `**${n}**: ${STAR_DESCRIPTIONS[n] ?? 'Cần luận theo vị trí và Tam Phương Tứ Chính.'}`).join('\n') : 'Cung vô chính diệu, trọng tâm xem Tam Phương Tứ Chính và cung mượn.',
      '',
      '**【Đại Hạn hiện tại】**',
      currentDx ? `Đang hành Đại Hạn ${currentDx.startAge}–${currentDx.endAge} tại **${currentDx.palaceName}**. Nên xem sự liên động giữa Đại Hạn và ${palaceName}.` : 'Luận theo Bản Mệnh và Tam Phương Tứ Chính.',
    ].filter(Boolean).join('\n');
  }

  if (isLove) {
    const { names: fqMajors, borrowed } = getEffectiveMajors(chart, fuqi);
    const fqStar = fqMajors[0];
    const fqInfo = fqStar ? STAR_IN_FUQI_GU[fqStar] : undefined;
    return [
      '**【Tình cảm & Hôn nhân】**',
      fqInfo ? `Phu Thê ${borrowed ? '(mượn đối cung)' : ''} có **${fqMajors.join(' · ')}**: ${fqInfo.summary}` : `Phu Thê: ${fmtStars(fuqi, 'vi')}.`,
      '',
      `**Chi tiết Phu Thê**: ${fmtStars(fuqi, 'vi')}`,
      fqInfo?.spouse_traits ? `**Bạn đời**: ${fqInfo.spouse_traits}` : '',
      fqInfo?.good ? `**Thuận lợi**: ${fqInfo.good}` : '',
      fqInfo?.bad ? `**Cần lưu ý**: ${fqInfo.bad}` : '',
      `**Phúc Đức (nội tâm)**: ${fmtStars(phucduc, 'vi')}`,
      currentDx ? `**Đại Hạn**: ${currentDx.startAge}–${currentDx.endAge} (${currentDx.palaceName}) - nên quan sát nhịp cảm xúc và cam kết.` : '',
    ].filter(Boolean).join('\n');
  }

  if (isCareer) {
    const { names: glMajors } = getEffectiveMajors(chart, quanloc);
    return [
      '**【Sự nghiệp】**',
      `Quan Lộc: **${glMajors.join(' · ') || 'Vô Chính Diệu'}**. ${fmtStars(quanloc, 'vi')}.`,
      `Tài Bạch: ${fmtStars(taibach, 'vi')}.`,
      `Thiên Di (môi trường ngoài): ${fmtStars(thiendi, 'vi')}.`,
      currentDx ? `Đại Hạn hiện tại: ${currentDx.startAge}–${currentDx.endAge} (${currentDx.palaceName}) - phù hợp đánh giá thời điểm chuyển hướng hoặc tích lũy.` : '',
    ].filter(Boolean).join('\n');
  }

  if (isWealth) {
    const { names: cbMajors } = getEffectiveMajors(chart, taibach);
    return [
      '**【Tài lộc】**',
      `Tài Bạch: **${cbMajors.join(' · ') || 'Vô Chính Diệu'}**. ${fmtStars(taibach, 'vi')}.`,
      `Điền Trạch (kho tài): ${fmtStars(dientrach, 'vi')}.`,
      `Quan Lộc (nguồn thu): ${fmtStars(quanloc, 'vi')}.`,
      currentDx ? `Đại Hạn hiện tại: ${currentDx.startAge}–${currentDx.endAge} (${currentDx.palaceName}).` : '',
      'Gợi ý: ưu tiên quản trị dòng tiền, tránh quyết định tài chính theo cảm xúc.',
    ].filter(Boolean).join('\n');
  }

  if (isHealth) {
    return [
      '**【Sức khỏe】**',
      `Tật Ách: ${fmtStars(tatch, 'vi')}.`,
      `Mệnh Cung: ${fmtStars(ming, 'vi')}.`,
      'Lưu ý: nội dung mang tính tham khảo phong thủy/mệnh lý, không thay thế chẩn đoán hoặc điều trị y khoa.',
    ].join('\n');
  }

  if (isPersonality) {
    return [
      '**【Tính cách】**',
      `Mệnh: **${mingMajors.join(' · ') || 'Vô Chính Diệu'}**. ${mingMajors.map((n) => STAR_DESCRIPTIONS[n] ?? '').filter(Boolean).join(' ') || primaryDesc}`,
      `Thiên Di: ${fmtStars(thiendi, 'vi')}.`,
      `Phúc Đức: ${fmtStars(phucduc, 'vi')}.`,
    ].join('\n');
  }

  const topPatterns = patterns.slice(0, 4);
  return [
    '**【Tổng quan Bản Mệnh】**',
    `${chart.yinYangGender ?? ''} · **${chart.wuxingJuName || ''}** · Mệnh tại ${ming ? `${STEMS[ming.stem]}${BRANCHES[ming.branch]}` : ''} · ${mingBorrowed ? 'mượn đối cung' : 'chính tinh'} **${mingMajors.join(' · ') || '—'}**.`,
    `**${primaryStar}**: ${primaryDesc}`,
    '',
    '**【Cách cục nổi bật】**',
    topPatterns.length ? topPatterns.map((p) => `- **${p.name}**: ${p.description}`).join('\n') : '- Cấu trúc tương đối hài hòa, cần luận theo Đại Hạn và Tam Phương Tứ Chính.',
    '',
    '**【Tam Phương Tứ Chính】**',
    `- Mệnh: ${fmtStars(ming, 'vi')}`,
    `- Tài Bạch: ${fmtStars(taibach, 'vi')}`,
    `- Quan Lộc: ${fmtStars(quanloc, 'vi')}`,
    `- Thiên Di: ${fmtStars(thiendi, 'vi')}`,
    '',
    currentDx ? `**Đại Hạn hiện tại**: ${currentDx.startAge}–${currentDx.endAge} (${currentDx.palaceName}).` : '',
  ].filter(Boolean).join('\n');
}

function branchRelation(a: number, b: number) {
  const diff = ((b - a) % 12 + 12) % 12;
  if (diff === 0) return { label: 'Đồng Cung Cộng Hưởng', detail: 'Hai Mệnh cung cùng địa chi, tư duy và nhịp sống dễ đồng pha.' };
  if (diff === 4 || diff === 8) return { label: 'Tam Hợp Tương Trợ', detail: 'Hai cung tạo Tam Hợp, khí trường thuận, tốt cho tình cảm và hợp tác.' };
  if (diff === 6) return { label: 'Đối Cung Bổ Trợ', detail: 'Mệnh đối chiếu nhau qua trục Di - Mệnh, bổ sung và thu hút rõ.' };
  if (diff === 3 || diff === 9) return { label: 'Hình Xung Ma Sát', detail: 'Nhịp độ khác nhau, cần ranh giới và phân công rõ ràng.' };
  return { label: 'Bình Hòa Tiệm Tiến', detail: 'Tiên thiên ít xung khắc, bền vững nhờ giao tiếp và mục tiêu chung.' };
}

export function renderHeming(input: HemingRequest): string {
  const { chartA, chartB, question } = input;
  const nameA = chartA.birthInfo?.name || 'Người A';
  const nameB = chartB.birthInfo?.name || 'Người B';
  const mingA = (chartA.palaces ?? []).find((p) => p.branch === chartA.mingGongBranch);
  const mingB = (chartB.palaces ?? []).find((p) => p.branch === chartB.mingGongBranch);
  const fqA = findPalace(chartA, 'Phu Thê', '夫妻');
  const fqB = findPalace(chartB, 'Phu Thê', '夫妻');
  const mA = getEffectiveMajors(chartA, mingA); const mB = getEffectiveMajors(chartB, mingB);
  const fA = getEffectiveMajors(chartA, fqA); const fB = getEffectiveMajors(chartB, fqB);
  const rel = branchRelation(chartA.mingGongBranch ?? 0, chartB.mingGongBranch ?? 0);
  const dxA = (chartA.daXians ?? [])[chartA.currentDaXianIndex ?? 0];
  const dxB = (chartB.daXians ?? [])[chartB.currentDaXianIndex ?? 0];
  const fqInfoA = fA.names[0] ? STAR_IN_FUQI_GU[fA.names[0]] : undefined;
  const fqInfoB = fB.names[0] ? STAR_IN_FUQI_GU[fB.names[0]] : undefined;

  return [
    '**【Tổng luận Hợp Bàn】**',
    `${nameA} (Mệnh ${mingA ? `${STEMS[mingA.stem]}${BRANCHES[mingA.branch]}` : ''} · ${mA.names.join(' · ') || 'Vô Chính Diệu'}) và ${nameB} (Mệnh ${mingB ? `${STEMS[mingB.stem]}${BRANCHES[mingB.branch]}` : ''} · ${mB.names.join(' · ') || 'Vô Chính Diệu'}) tạo thành **${rel.label}**. ${rel.detail}`,
    '',
    `**【${nameA}】** Mệnh: ${mA.names.join(' · ') || 'Vô Chính Diệu'}. Phu Thê: ${fA.names.join(' · ') || 'Vô Chính Diệu'}. ${fqInfoA?.summary || ''}`,
    `**【${nameB}】** Mệnh: ${mB.names.join(' · ') || 'Vô Chính Diệu'}. Phu Thê: ${fB.names.join(' · ') || 'Vô Chính Diệu'}. ${fqInfoB?.summary || ''}`,
    '',
    '**【Đại Hạn & Gợi ý】**',
    question ? `Câu hỏi: ${question}` : '',
    `${nameA}: Đại Hạn ${dxA ? `${dxA.startAge}–${dxA.endAge} (${dxA.palaceName})` : '—'}. ${nameB}: Đại Hạn ${dxB ? `${dxB.startAge}–${dxB.endAge} (${dxB.palaceName})` : '—'}.`,
    'Khuyến nghị: giao tiếp rõ ràng, tôn trọng nhịp Đại Hạn của nhau; dùng luận giải như công cụ phản chiếu, không thay thế quyết định thực tế.',
  ].filter(Boolean).join('\n');
}
