import type { AstroInterpretationRequest } from './types';
import { ASTRO_REPORT_TEMPLATE_MD } from './report-template';
import { ASTRO_SR_REPORT_TEMPLATE_MD } from './report-template-sr';

function genderLabel(g?: string) {
  if (g === 'male') return 'Nam';
  if (g === 'female') return 'Nữ';
  if (g === 'other') return 'Khác';
  return 'Chưa cung cấp';
}

export function buildAstroPrompt(input: AstroInterpretationRequest): string {
  const { chart, question } = input;
  const isSR = chart.chartType === 'solar-return';
  const gender = (chart as any).input?.gender;
  const gLabel = genderLabel(gender);
  const focus = question?.trim() || (isSR ? 'Luận giải vận năm Solar Return theo dữ liệu chart và timeline có sẵn.' : 'Kể lại bức tranh cuộc đời từ lá số natal: nội tâm, các chương đời, bước ngoặt và ý nghĩa cho câu hỏi hiện tại.');
  const topAspects = [...chart.aspects].sort((a, b) => a.orb - b.orb).slice(0, 8)
    .map((a) => ({ p1: a.p1, p2: a.p2, type: a.type, orb: +a.orb.toFixed(2), applying: a.applying ?? null }));
  const natalAspects = input.natalChart ? [...input.natalChart.aspects].sort((a,b)=>a.orb-b.orb).slice(0,6).map(a=>({p1:a.p1,p2:a.p2,type:a.type,orb:+a.orb.toFixed(2)})) : [];
  const timelineEvents = (input.timeline?.events || []).slice(0, 12).map((e:any)=>({date:e.date?.slice(0,10),type:e.type,moving:e.movingPoint,target:e.targetPoint,aspect:e.aspect,orb:+Number(e.orb).toFixed(2),score:+Number(e.score).toFixed(2)}));
  const compactPlanets = (c:any)=> (c?.planets||[]).map((p:any)=>({n:p.name,s:p.signVi,d:+Number(p.degree).toFixed(2),h:p.house,r:!!p.retrograde}));
  const compactHouses = (c:any)=> (c?.houses||[]).map((h:any)=>({h:h.house,s:h.signVi,d:+Number(h.degree).toFixed(2)}));

  const rules = isSR ? [
    '- Bắt buộc đúng 14 heading SR: ## 1. Tóm tắt năm ... ## 14. Ghi chú (theo đúng tên heading template SR).',
    '- Natal là nền, SR là lớp phủ; dùng natalChart khi có.',
    '- Chỉ dùng timeline events có thật cho bước ngoặt/mốc; nêu date/aspect/orb. Không bịa eclipse/lunation/profection/ZR/quarti-solar.',
    '- Mục thiếu data: giữ heading và ghi rõ "Chưa có dữ liệu trong hệ thống". Không có checklist 3 tháng/30 ngày.',
  ] : [
    '- Bắt buộc đúng 8 heading natal: ## Mở đầu, ## Dấu ấn cốt lõi, ## Hành trình nội tâm, ## Các chương cuộc đời, ## Các chu kỳ và bước ngoặt, ## Lời kết cho câu hỏi của bạn, ## Câu hỏi tự đối chiếu, ## Ghi chú.',
    '- Văn phân tích kể chuyện, prose-first, không checklist 30 ngày. Thiếu timing chi tiết thì nói rõ giới hạn.',
  ];

  return [
    'Bạn là chuyên gia chiêm tinh cao cấp. Viết luận giải SÂU, CÁ NHÂN HÓA, dựa trên dữ liệu được cung cấp.',
    'Không bịa dữ liệu. Không phán định mệnh. Không y khoa/pháp lý/đầu tư cụ thể. Giữ tên hành tinh tiếng Anh.',
    'Phong cách: prose-first, nối dữ liệu chart thành mạch ý nghĩa; hạn chế bullet list trừ bảng/mục bắt buộc. Mỗi mục lớn >=2 câu có căn cứ.',
    ...rules,
    '',
    '## BỐI CẢNH',
    `- Giới tính: ${gLabel}`,
    `- Loại chart: ${isSR ? `Solar Return${chart.meta.returnYear ? ` năm ${chart.meta.returnYear}` : ''}` : 'Natal'}`,
    `- Câu hỏi trọng tâm: ${focus}`,
    input.srContext ? `- SR Context: ${JSON.stringify(input.srContext)}` : '- SR Context: không có',
    input.timeline ? `- Timeline window: ${input.timeline.fromDate} -> ${input.timeline.toDate}; Transit tại ${input.timeline.transitLocation.city || ''} ${input.timeline.transitLocation.lat},${input.timeline.transitLocation.lng} ${input.timeline.transitLocation.tzStr}` : '- Timeline: chưa có dữ liệu',
    '',
    '## DỮ LIỆU CHART CHÍNH (compact)',
    `- Subject: ${JSON.stringify({name:chart.subject?.name,dt:chart.subject?.dateTimeText,loc:chart.subject?.locationText,tz:chart.subject?.tzStr})}`,
    `- Planets: ${JSON.stringify(compactPlanets(chart))}`,
    `- Houses: ${JSON.stringify(compactHouses(chart))}`,
    `- Top aspects: ${JSON.stringify(topAspects)}`,
    '',
    '## DỮ LIỆU NATAL (nếu có)',
    input.natalChart ? `- Natal planets: ${JSON.stringify(compactPlanets(input.natalChart))}` : '- Không có natalChart riêng',
    natalAspects.length ? `- Natal top aspects: ${JSON.stringify(natalAspects)}` : '',
    '',
    '## TIMELINE EVENTS (chỉ dùng những event này)',
    timelineEvents.length ? JSON.stringify(timelineEvents) : '[]',
    input.timeline?.warnings?.length ? `- Timeline warnings: ${JSON.stringify(input.timeline.warnings)}` : '',
    '',
    '## YÊU CẦU XUẤT BẢN',
    '- Đủ heading bắt buộc; mỗi mục lớn có căn cứ dữ liệu và marker ●●●/●●○/●○○.',
    '- Mốc timeline chỉ từ events trên. Mục thiếu data: giữ heading + "Chưa có dữ liệu trong hệ thống".',
  ].join('\n');
}
