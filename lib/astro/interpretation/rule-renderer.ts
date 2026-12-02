import type { AstroInterpretationRequest } from './types';

function byName(chart: any, n: string) { return chart?.planets?.find((p: any) => p.name.toLowerCase() === n.toLowerCase()); }
function conf(score: number) { return score >= 3 ? '●●●' : score === 2 ? '●●○' : '●○○'; }
function fmt(p: any) { return p ? `${p.name} ${p.signVi} ${p.degree.toFixed(2)}°, nhà ${p.house ?? '—'}${p.retrograde ? ', R' : ''}` : 'chưa có dữ liệu'; }
function aspectLine(a: any) { return `${a.p1} ${a.type} ${a.p2} (orb ${Number(a.orb).toFixed(2)}°${a.applying === true ? ', đang áp' : a.applying === false ? ', đang tách' : ''})`; }

function renderNatal(input: AstroInterpretationRequest): string {
  const { chart, question } = input;
  const focus = question?.trim() || 'Bức tranh cuộc đời từ lá số natal';
  const sun = byName(chart,'Sun'); const moon = byName(chart,'Moon'); const mercury = byName(chart,'Mercury');
  const venus = byName(chart,'Venus'); const mars = byName(chart,'Mars'); const jupiter = byName(chart,'Jupiter');
  const saturn = byName(chart,'Saturn'); const uranus = byName(chart,'Uranus'); const neptune = byName(chart,'Neptune'); const pluto = byName(chart,'Pluto');
  const asc = chart.houses.find((h:any)=>h.house===1); const mc = chart.houses.find((h:any)=>h.house===10);
  const ic = chart.houses.find((h:any)=>h.house===4); const dc = chart.houses.find((h:any)=>h.house===7);
  const aspects = [...(chart.aspects||[])].sort((a:any,b:any)=>a.orb-b.orb).slice(0,10);
  const hard = aspects.filter((a:any)=>/square|opposition/i.test(a.type)).slice(0,2);
  const soft = aspects.filter((a:any)=>/trine|sextile|conjunction/i.test(a.type)).slice(0,2);
  const name = chart.subject?.name || 'bạn';

  return [
    '# Luận giải lá số Natal',
    '',
    '## Mở đầu',
    `Khi nhìn vào lá số natal của ${name}, điều đáng chú ý trước hết không phải một “định mệnh” cố định, mà là một cấu trúc xu hướng: cách bạn nhận thức thế giới, phản ứng cảm xúc, và chọn hướng đi khi đứng trước ngã rẽ. Với câu hỏi "${focus}", phần dữ liệu rõ nhất hiện nằm ở vị trí hành tinh, nhà và các góc chiếu natal. Những lớp như transit/progression chi tiết, lots, profection hay bối cảnh sống cụ thể chưa có trong hệ thống, nên luận giải này sẽ đi sâu vào những gì chart thực sự cho thấy và đánh dấu rõ giới hạn khi cần. ${conf(2)} *(dữ liệu natal chart; thiếu lớp timing chi tiết)*`,
    '',
    '## Dấu ấn cốt lõi',
    `${sun ? `Ở trung tâm, ${fmt(sun)} cho thấy nguồn ý chí và cảm giác "tôi là ai" của ${name}. Vị trí Sun ở nhà ${sun.house ?? '—'} gợi rằng hành trình khẳng định bản thân thường gắn với những trải nghiệm thuộc lĩnh vực nhà đó, nơi bạn cần tỏa sáng bằng năng lực thật thay vì vai trò được gán.` : 'Sun chưa có dữ liệu rõ.'} ${moon ? `Bên cạnh đó, ${fmt(moon)} mô tả lớp cảm xúc bên dưới: bạn có thể xử lý bên ngoài khá lý trí, nhưng bên trong vẫn cần một dạng an toàn rất riêng để có thể thả lỏng.` : ''} ${asc ? `Ascendant ${asc.signVi} ${asc.degree.toFixed(2)}° cho thấy "cửa ngõ" bạn bước ra thế giới — ấn tượng ban đầu, cách bạn bắt đầu một việc, và phản xạ tự nhiên khi môi trường thay đổi.` : ''} ${conf(sun&&moon&&asc?3:2)} *(Sun, Moon, Ascendant)*`,
    '',
    soft.length ? `Những góc hỗ trợ nổi bật trong chart tạo ra các "đường thoát" tự nhiên. ${soft.map(aspectLine).join('; ')}. Khi tận dụng đúng, đây là những điểm giúp bạn phục hồi nhanh hơn sau thử thách, hoặc có khả năng biến căng thẳng thành hành động có kết quả. ${conf(2)} *(top soft aspects)*` : `Chart hiện chưa cho thấy nhiều góc hỗ trợ orb rất chặt trong nhóm nổi bật; điều này không có nghĩa là thiếu tiềm năng, mà gợi rằng sự ổn định cần được xây qua trải nghiệm và lựa chọn có ý thức. ${conf(1)} *(top aspects)*`,
    hard.length ? `Ngược lại, các góc căng ${hard.map(aspectLine).join('; ')} cho thấy nơi bạn dễ gặp ma sát giữa nhu cầu bên trong và hoàn cảnh bên ngoài. Đây không phải "lỗi" của lá số, mà là vùng áp lực tạo trưởng thành: nếu nhận diện được mô thức lặp lại, bạn có thể chủ động chọn phản ứng thay vì bị cuốn theo quán tính. ${conf(2)} *(top hard aspects)*` : `Các góc căng orb chặt không quá nổi bật trong nhóm top aspects, nhưng vẫn nên đọc toàn bộ chart theo bối cảnh sống thực tế. ${conf(1)} *(top aspects)*`,
    '',
    '## Hành trình nội tâm',
    `${mercury ? `Tư duy và cách bạn kể câu chuyện của chính mình chịu ảnh hưởng mạnh từ ${fmt(mercury)}. Đây là vùng cho thấy bạn tiếp nhận thông tin, đưa ra quyết định và tự thuyết phục mình như thế nào.` : ''} ${venus ? `Trong khi đó, ${fmt(venus)} nói về điều bạn coi là có giá trị: cái gì khiến bạn thấy đáng giữ, đáng yêu, đáng đầu tư.` : ''} ${mars ? `${fmt(mars)} bổ sung lớp động lực — khi muốn gì, bạn tiến tới theo cách nào, và khi bị chặn lại thì phản ứng ra sao.` : ''}`.trim() + ` ${conf(2)} *(Mercury, Venus, Mars)*`,
    '',
    `${saturn || jupiter ? `Trục trưởng thành trong chart thể hiện qua ${[jupiter ? fmt(jupiter) : null, saturn ? fmt(saturn) : null].filter(Boolean).join('; ')}. Jupiter thường mở ra cảm giác cơ hội, niềm tin và chỗ bạn muốn mở rộng; Saturn lại nhắc về giới hạn, trách nhiệm và phần phải làm đủ chín mới bền. Sự căng giữa "muốn đi nhanh" và "cần đi chắc" có thể là một chủ đề lặp lại, nhưng chính nó tạo nên chiều sâu cá nhân khi bạn học cách cân bằng.` : 'Chưa đủ dữ liệu rõ ràng về trục Jupiter-Saturn.'} ${conf(2)} *(Jupiter, Saturn)*`,
    '',
    `${uranus || neptune || pluto ? `Ở lớp sâu hơn, các hành tinh thế hệ ${[uranus?`Uranus nhà ${uranus.house ?? '—'}`:null, neptune?`Neptune nhà ${neptune.house ?? '—'}`:null, pluto?`Pluto nhà ${pluto.house ?? '—'}`:null].filter(Boolean).join(', ')} cho thấy những vùng đời sống nơi bạn không chỉ thay đổi theo ý muốn, mà còn bị mời gọi chuyển hóa qua hoàn cảnh, nhận thức hoặc khủng hoảng tăng trưởng.` : ''} ${conf(2)} *(outer planets)*`,
    '',
    '## Các chương cuộc đời',
    '### Nền tảng gia đình và tuổi thơ',
    `${moon ? `Với Moon ở nhà ${moon.house ?? '—'} và góc IC ${ic ? `${ic.signVi} ${ic.degree.toFixed(2)}°` : 'chưa rõ'}, nền tảng cảm xúc của ${name} có xu hướng gắn với nhu cầu được an toàn theo cách rất cụ thể. Trải nghiệm ban đầu về gia đình, sự chăm sóc hoặc nơi thuộc về có thể để lại dấu ấn lâu dài, không phải để khóa bạn vào quá khứ, mà để lý giải vì sao một số tình huống hiện tại vẫn chạm mạnh vào cảm xúc.` : 'Chưa đủ dữ liệu Moon/IC để đi sâu.'} ${conf(moon?2:1)} *(Moon, IC)*`,
    '',
    '### Học vấn, tư duy và cách học',
    `${mercury ? `Mercury nhà ${mercury.house ?? '—'} cho thấy cách học hiệu quả của bạn không chỉ là "tiếp thu kiến thức", mà là biến kiến thức thành ngôn ngữ, hệ thống hoặc kỹ năng có thể dùng được. Khi môi trường cho phép bạn hỏi, thử và kết nối ý tưởng, trí tuệ của bạn thường hoạt động sắc hơn.` : 'Cần thêm dữ liệu Mercury/nhà 3-9.'} ${conf(mercury?2:1)} *(Mercury)*`,
    '',
    '### Sự nghiệp và dấu ấn xã hội',
    `${mc ? `MC ${mc.signVi} ${mc.degree.toFixed(2)}°` : 'MC chưa rõ'} ${sun ? `kết hợp Sun nhà ${sun.house ?? '—'}` : ''} ${saturn ? `và Saturn nhà ${saturn.house ?? '—'}` : ''} vẽ ra một chương sự nghiệp nơi dấu ấn xã hội không đến từ một khoảnh khắc may mắn, mà từ việc bạn chịu trách nhiệm với giá trị mình tạo ra. Có thể có giai đoạn bạn nghi ngờ hướng đi, nhưng chart cho thấy sự nghiệp bền thường gắn với tính nhất quán và năng lực thực. ${conf(2)} *(MC, Sun, Saturn)*`,
    '',
    '### Tiền bạc và cảm giác an toàn vật chất',
    `${venus ? `Venus nhà ${venus.house ?? '—'}` : 'Venus'} ${jupiter ? `cùng Jupiter nhà ${jupiter.house ?? '—'}` : ''} gợi rằng tiền bạc với bạn không chỉ là con số, mà là cảm giác được chọn, được yên tâm và có quyền tự quyết. Cách bạn kiếm, giữ, chi tiêu thường phản ánh niềm tin về giá trị bản thân. Đây là mô thức xu hướng, không phải dự báo tài chính hay cam kết thu nhập. ${conf(2)} *(Venus, Jupiter, houses 2/8)*`,
    '',
    '### Tình yêu, gắn kết và các mối quan hệ',
    `${venus && mars ? `Trục Venus ${venus.signVi} - Mars ${mars.signVi} cho thấy trong quan hệ, bạn vừa cần sự hòa hợp vừa cần cảm giác sống động. Bạn có thể bị hút bởi người khác ở điểm bổ sung hoặc đối trọng với mình.` : 'Cần thêm Venus/Mars.'} ${dc ? `Descendant ${dc.signVi} gợi kiểu người hoặc kiểu quan hệ khiến bạn lớn lên qua va chạm.` : ''} Quan hệ bền thường đến khi bạn phân biệt rõ giữa hấp dẫn ban đầu và nhu cầu gắn kết lâu dài. ${conf(venus||mars?2:1)} *(Venus, Mars, Descendant)*`,
    '',
    '### Sức khỏe và nhịp sống',
    `${moon || mars || saturn ? `Các chỉ báo như ${[moon?`Moon nhà ${moon.house ?? '—'}`:null, mars?`Mars nhà ${mars.house ?? '—'}`:null, saturn?`Saturn nhà ${saturn.house ?? '—'}`:null].filter(Boolean).join(', ')} gợi nhịp sống của bạn nhạy với căng thẳng kéo dài, thiếu nghỉ ngơi hoặc ép mình vận hành quá sức.` : 'Chưa đủ dữ liệu chi tiết.'} Đây chỉ là xu hướng năng lượng trong chiêm tinh, không phải chẩn đoán y khoa; nếu có vấn đề sức khỏe thực tế, cần theo dõi với chuyên môn phù hợp. ${conf(1)} *(Moon/Mars/Saturn, chỉ xu hướng)*`,
    '',
    '## Các chu kỳ và bước ngoặt',
    'Vì hệ thống hiện chưa có dữ liệu transit/progression/lunation/profection theo ngày, phần này chỉ nên đọc như khung chu kỳ lớn mang tính tham khảo: Saturn Return (khoảng 29-30 và 58-60 tuổi) thường đặt câu hỏi về trách nhiệm và cấu trúc sống; Jupiter Return (khoảng 12 năm/lần) thường mở cửa cơ hội mở rộng; chu kỳ Node (khoảng 18-19 năm) gợi những lần đổi hướng quan trọng. Khi có dữ liệu timeline chi tiết, mới nên gắn bước ngoặt vào mốc ngày cụ thể. ●○○ *(thiếu transit/progression data)*',
    '',
    '## Lời kết cho câu hỏi của bạn',
    `Quay lại "${focus}", lá số của ${name} cho thấy một người có cả nhu cầu khẳng định bản thân và nhu cầu được an toàn cảm xúc. ${sun && moon ? `Sun ${sun.signVi} và Moon ${moon.signVi} tạo nên một nhịp kéo giữa phần muốn tiến lên và phần cần được neo lại.` : ''} ${hard[0] ? `Góc ${aspectLine(hard[0])} nhắc rằng thử thách không nằm ở việc tránh xung đột, mà ở việc chọn cách trưởng thành qua xung đột.` : ''} ${soft[0] ? `Trong khi đó, ${aspectLine(soft[0])} cho thấy bạn vẫn có điểm tựa để xoay chuyển khi biết dùng đúng thế mạnh.` : ''} Điều quan trọng nhất không phải lá số dự đoán bạn sẽ ra sao, mà là bạn dùng hiểu biết này để sống có ý thức hơn ở những chương đang mở ra. ${conf(2)} *(tổng hợp chart + câu hỏi)*`,
    '',
    '## Câu hỏi tự đối chiếu',
    '- Khi căng thẳng đến, bạn thường phản ứng theo Sun/Moon của mình hay theo kỳ vọng của người khác?',
    '- Mô thức nào trong sự nghiệp, tiền bạc hay quan hệ đang lặp lại đủ lâu để cần được nhìn thẳng?',
    '- Nếu năm nay chỉ chọn một thay đổi có ý thức, bạn muốn thay đổi ở mảng nào trước?',
    '',
    '## Ghi chú',
    '- Lá số mô tả xu hướng và tiềm năng, không quyết định số phận.',
    '- Chiêm tinh là hệ biểu tượng, chưa có bằng chứng khoa học về khả năng dự đoán; dùng như công cụ tự hiểu mình.',
    '- Không thay thế tư vấn y tế, tâm lý, tài chính hay pháp lý.',
  ].join('\n');
}

function renderSR(input: AstroInterpretationRequest): string {
  const { chart, natalChart, timeline, question, srContext } = input;
  const focus = question?.trim() || 'Luận giải vận năm Solar Return';
  const srSun = byName(chart,'Sun'); const srMoon = byName(chart,'Moon'); const srAsc = chart.houses.find((h:any)=>h.house===1);
  const srSaturn = byName(chart,'Saturn'); const srJupiter = byName(chart,'Jupiter'); const srVenus = byName(chart,'Venus'); const srMars = byName(chart,'Mars');
  const natalSun = byName(natalChart,'Sun'); const natalMoon = byName(natalChart,'Moon'); const natalAsc = natalChart?.houses?.find((h:any)=>h.house===1);
  const aspects = [...(chart.aspects||[])].sort((a:any,b:any)=>a.orb-b.orb).slice(0,8);
  const events = [...(timeline?.events||[])].sort((a:any,b:any)=>b.score-a.score);
  const topEvents = events.slice(0,10);
  const from = srContext?.fromDate || timeline?.fromDate || 'Chưa có dữ liệu';
  const to = srContext?.toDate || timeline?.toDate || 'Chưa có dữ liệu';
  const loc = srContext?.transitLocation || timeline?.transitLocation;
  const locText = loc ? `${loc.city || 'Vị trí đã chọn'} · ${loc.lat}, ${loc.lng} · ${loc.tzStr}` : 'Chưa có dữ liệu location transit';
  const name = chart.subject?.name || natalChart?.subject?.name || 'Người dùng';
  const year = srContext?.srYear || chart.meta.returnYear || '';

  return [
    `# VẬN NĂM SOLAR RETURN ${year}: ${name}`,
    `**Hiệu lực:** ${from} đến ${to} · **Transit tính tại:** ${locText}`,
    '',
    '## 1. Tóm tắt năm',
    `Năm Solar Return ${year} của ${name} mở ra như một chương có trọng tâm rõ: ${srSun ? `Sun SR ở ${srSun.signVi} nhà ${srSun.house ?? '—'}` : 'chủ đề Sun SR chưa rõ'} đặt câu hỏi về việc bạn muốn dùng năng lượng sống của mình vào đâu. ${srMoon ? `Moon SR ở ${srMoon.signVi} nhà ${srMoon.house ?? '—'}` : ''} cho thấy nhịp cảm xúc sẽ là thước đo quan trọng cho các quyết định lớn. ${conf(2)} *(Sun/Moon SR)*`,
    '',
    `Nếu gói năm này trong một câu, tôi sẽ gọi đây là "năm phải nhìn rõ ưu tiên thật sự". Câu hỏi trọng tâm bạn đặt ra là "${focus}", và dữ liệu chart gợi rằng câu trả lời không đến từ một cú bẻ ngoặt duy nhất, mà từ cách bạn xử lý các mốc kích hoạt nối tiếp nhau. ${topEvents[0] ? `Mốc nổi bật nhất trong timeline là ${topEvents[0].type==='transit'?'Transit':'Progression'} ${topEvents[0].movingPoint} ${topEvents[0].aspect} natal ${topEvents[0].targetPoint} (${topEvents[0].date.slice(0,10)}, orb ${topEvents[0].orb.toFixed(2)}°).` : 'Hiện chưa có mốc timeline nổi bật đủ rõ trong dữ liệu.'} ${conf(topEvents[0]?2:1)} *(SR chart + timeline)*`,
    '',
    '## 2. Bức tranh tổng thể của năm',
    `${srAsc ? `Ascendant SR ${srAsc.signVi} ${srAsc.degree.toFixed(2)}° cho thấy "khí chất" của năm: cách bạn bước vào trải nghiệm, cách người khác nhìn thấy bạn, và phản ứng mặc định khi có biến động.` : 'ASC SR chưa rõ.'} ${natalSun ? `Đặt lên nền natal Sun ${natalSun.signVi} nhà ${natalSun.house ?? '—'}, năm nay không thay thế con người cốt lõi của bạn mà tạo một lớp thời tiết mới lên đó.` : 'Chưa có natalChart để đối chiếu nền.'} ${aspects.length ? `Các góc SR nổi bật như ${aspects.slice(0,3).map(aspectLine).join('; ')} cho thấy năm có cả điểm đẩy và điểm ma sát, vì vậy nhịp hành động nên linh hoạt nhưng không vội vàng.` : ''} ${conf(2)} *(SR ASC/Sun/Moon/aspects, natal overlay)*`,
    '',
    '## 3. Cung Mọc SR và chủ tinh năm',
    `${srAsc ? `SR Ascendant ${srAsc.signVi} gợi phong thái năm thiên về những chủ đề của cung này khi bạn ra ngoài thế giới.` : 'Thiếu ASC SR.'} SR ASC rơi vào nhà natal nào: Chưa có dữ liệu trong hệ thống. Chủ tinh profection: Chưa có dữ liệu trong hệ thống. ${conf(srAsc?2:1)} *(ASC SR; profection chưa có data)*`,
    '',
    '## 4. Trọng tâm năm: Mặt Trời SR',
    `${srSun ? `${fmt(srSun)} là điểm sáng chủ đạo của năm. Đây là nơi bạn được mời gọi đầu tư ý chí, sự hiện diện và quyết định. Khi Sun SR rơi vào nhà ${srSun.house ?? '—'}, các câu chuyện của nhà đó có xu hướng trở thành "sân khấu chính" trong năm ${year}.` : 'Thiếu dữ liệu Sun SR.'} ${natalSun ? `So với natal Sun ${natalSun.signVi}, lớp SR này có thể khuếch đại hoặc điều chỉnh cách bạn thể hiện bản thân, tùy vào bạn đang sống đúng nhu cầu cốt lõi hay đang phản ứng theo áp lực bên ngoài.` : ''} ${conf(srSun?2:1)} *(Sun SR + natal Sun)*`,
    '',
    '## 5. Nhịp cảm xúc: Mặt Trăng SR',
    `${srMoon ? `${fmt(srMoon)} cho thấy cảm xúc trong năm không chỉ là "phản ứng", mà là hệ thống báo hiệu. Những gì khiến bạn bất an, dễ xúc động, hoặc cần được bảo vệ sẽ chỉ ra bạn đang thiếu hoặc đang cần điều chỉnh điều gì.` : 'Thiếu dữ liệu Moon SR.'} ${natalMoon ? `Đặt cạnh natal Moon ${natalMoon.signVi}, có thể thấy năm nay kích hoạt một lớp nhu cầu quen thuộc nhưng trong bối cảnh khác.` : ''} Chuỗi góc chiếu áp vào của Moon: Chưa có dữ liệu trong hệ thống. ${conf(srMoon?2:1)} *(Moon SR/natal; Moon aspects list chưa có)*`,
    '',
    '## 6. Các hành tinh khác và đối chiếu với natal',
    `${srJupiter ? `Jupiter SR nhà ${srJupiter.house ?? '—'} gợi vùng có thể mở rộng khi bạn sẵn sàng học hoặc tin vào khả năng của mình.` : ''} ${srSaturn ? `Saturn SR nhà ${srSaturn.house ?? '—'} nhắc về giới hạn, trách nhiệm và phần cần cấu trúc lại để bền.` : ''} ${srVenus ? `Venus SR nhà ${srVenus.house ?? '—'} liên quan đến giá trị, quan hệ và điều bạn muốn giữ gìn.` : ''} ${srMars ? `Mars SR nhà ${srMars.house ?? '—'} cho thấy nơi năng lượng hành động sẽ dồn tới, đồng thời là vùng dễ bốc nếu thiếu nhịp nghỉ.` : ''} ${natalChart ? 'Vì natal chart đã có, các vị trí SR này nên được đọc như lớp phủ lên nền natal, không thay thế hẳn xu hướng gốc.' : 'Natal chart chưa được truyền vào để đối chiếu đầy đủ.'} ${conf(2)} *(SR planets + natal overlay)*`,
    '',
    '## 7. Các lớp dự báo khác trong năm',
    `- Transit: ${events.some((e:any)=>e.type==='transit') ? `Có ${events.filter((e:any)=>e.type==='transit').length} mốc transit được lọc từ timeline thực tế.` : 'Chưa có dữ liệu trong hệ thống'}`,
    `- Secondary Progression: ${events.some((e:any)=>e.type==='progression') ? `Có ${events.filter((e:any)=>e.type==='progression').length} mốc progression được lọc từ timeline thực tế.` : 'Chưa có dữ liệu trong hệ thống'}`,
    '- Profection: Chưa có dữ liệu trong hệ thống',
    '- Nhật nguyệt thực: Chưa có dữ liệu trong hệ thống',
    '- Sao Thủy/Sao Kim/Sao Hỏa nghịch hành: Chưa có dữ liệu trong hệ thống',
    '- Progression/Lunar Return/quarti-solar/ZR chi tiết: Chưa có dữ liệu trong hệ thống',
    '',
    '## 8. Bảng đánh giá các mảng',
    '| Mảng | Kích hoạt | Thuận lợi (1-5) | Lý do chính |',
    '|---|---:|---:|---|',
    '| Bản thân | Vừa | 3 | Sun/Moon/ASC SR có dữ liệu; cần thêm profection/lunation để chắc hơn |',
    '| Gia đình | Vừa | 3 | Có thể liên quan Moon/nhà 4 nhưng chưa có lớp dự báo phụ |',
    '| Học tập | Thấp | 3 | Chưa có dữ liệu Mercury retrograde/profection nhà 3-9 |',
    '| Sự nghiệp | Vừa | 3 | SR Sun/Saturn/Jupiter và timeline cho tín hiệu, chưa đủ lớp đầy đủ |',
    '| Tài chính | Thấp | 3 | Đọc mô thức giá trị-an toàn, không dự báo số tiền |',
    '| Tình yêu | Vừa | 3 | Venus/Mars SR có dữ liệu; chưa có profection nhà 7 |',
    '| Sức khỏe | Thấp | 3 | Chỉ xu hướng nhịp sống; không chẩn đoán y khoa |',
    '| Đi xa/Tâm linh | Thấp | 3 | Chưa có dữ liệu profection nhà 9/12 hoặc eclipse chuyên sâu |',
    '',
    '## 9. Từng mảng đời sống trong năm',
    '### Bản thân và tinh thần',
    `Đây là mảng dễ cảm nhận rõ nhất trong năm ${year}. ${srSun ? `Sun SR nhà ${srSun.house ?? '—'}` : 'Sun SR'} khiến câu hỏi "mình đang sống vì điều gì" trở nên thực tế hơn. ${srMoon ? `Moon SR nhà ${srMoon.house ?? '—'}` : ''} cho thấy cảm xúc sẽ phản ứng nhanh khi bạn đi lệch nhu cầu thật. ${conf(2)} *(Sun/Moon SR)*`,
    '',
    '### Gia đình và chỗ ở',
    'Gia đình và chỗ ở có thể là vùng cần điều chỉnh, nhưng hệ thống chưa có dữ liệu profection nhà 4, lunation hay chỉ báo chuyển nhà chi tiết. Vì vậy, nên đọc như xu hướng cần quan sát, không kết luận sự kiện. Chưa có dữ liệu trong hệ thống cho lớp dự báo chuyên sâu của mảng này. ●○○',
    '',
    '### Học tập và giấy tờ',
    'Nếu bạn đang học, thi hoặc xử lý giấy tờ, nên ưu tiên sự rõ ràng và kiểm tra chéo. Chưa có dữ liệu Mercury nghịch hành hay profection nhà 3-9 trong hệ thống, nên không nên suy đoán trễ hạn hay sai sót cụ thể. ●○○',
    '',
    '### Sự nghiệp',
    `${srSaturn || srJupiter ? `Sự nghiệp trong năm có màu sắc của ${[srSaturn?'Saturn (trách nhiệm, cấu trúc)':null, srJupiter?'Jupiter (mở rộng, cơ hội)':null].filter(Boolean).join(' và ')}.` : 'Sự nghiệp cần đọc từ SR Sun/MC và timeline.'} ${topEvents.find((e:any)=>/Saturn|Jupiter|Sun/.test(e.movingPoint+e.targetPoint)) ? 'Timeline có mốc liên quan hành tinh xã hội/cá nhân quan trọng, cho thấy năm có nhịp thay đổi thật chứ không đứng yên.' : 'Chưa có mốc timeline sự nghiệp thật sự nổi bật.'} ${conf(2)} *(SR planets + timeline)*`,
    '',
    '### Tài chính',
    `${srVenus || srJupiter ? `Venus/Jupiter SR gợi mô thức giá trị-an toàn và cơ hội, nhưng đây không phải dữ liệu dự báo thu nhập hay đầu tư.` : 'Chưa có dữ liệu nổi bật.'} Nên đọc tài chính như câu hỏi về cách bạn định giá thời gian, công sức và rủi ro. Chưa có dữ liệu lot/profection tài chính trong hệ thống. ●○○`,
    '',
    '### Tình yêu và đối tác',
    `${srVenus || srMars ? `Venus/Mars SR cho thấy quan hệ có thể được kích hoạt qua nhu cầu gần gũi, thu hút hoặc ranh giới cá nhân.` : 'Chưa có dữ liệu Venus/Mars nổi bật.'} Nếu đang có quan hệ, năm nay phù hợp để nói rõ kỳ vọng; nếu độc thân, phù hợp để quan sát kiểu kết nối nào khiến bạn vừa hứng thú vừa an toàn. Chưa có dữ liệu profection nhà 7 trong hệ thống. ${conf(2)} *(Venus/Mars SR)*`,
    '',
    '### Con cái và sáng tạo',
    'Mảng này nên đọc ở mức xu hướng sáng tạo, niềm vui, hoặc dự án mang tính "đứa con tinh thần", trừ khi bạn có bối cảnh sống cụ thể. Chưa có dữ liệu trong hệ thống để kết luận sự kiện liên quan con cái. ●○○',
    '',
    '### Sức khỏe và nhịp sống',
    'Nhịp ngủ, căng thẳng và phục hồi là điểm nên quan sát trong năm có nhiều kích hoạt. Đây là xu hướng năng lượng, không phải chẩn đoán y khoa. Chưa có dữ liệu trong hệ thống cho chỉ báo y tế chuyên sâu. ●○○',
    '',
    '### Đi xa và tâm linh',
    'Có thể có nhu cầu mở rộng tầm nhìn hoặc tìm ý nghĩa, nhưng chưa có profection nhà 9/12 hay dữ liệu eclipse chuyên sâu. Đọc như xu hướng nội tâm. Chưa có dữ liệu trong hệ thống. ●○○',
    '',
    '### Bạn bè và cộng đồng',
    'Mạng lưới xã hội có thể thay đổi theo ưu tiên mới của năm, nhưng chưa có profection nhà 11. Chưa có dữ liệu trong hệ thống. ●○○',
    '',
    '### Hình ảnh cá nhân và làm đẹp',
    `${srAsc ? `SR Ascendant ${srAsc.signVi} ảnh hưởng đến phong thái và cách bạn muốn xuất hiện.` : 'ASC SR chưa rõ.'} Nếu thay đổi hình ảnh, nên chọn kiểu phù hợp với nhịp sống thật của năm thay vì đổi vì xung động ngắn hạn. ${conf(srAsc?2:1)} *(ASC SR)*`,
    '',
    '## 10. Dòng thời gian trong năm',
    '| Giai đoạn (tháng/quý) | Sự kiện chiêm tinh (từ data) | Chủ đề | Nên chú ý | Nên tránh |',
    '|---|---|---|---|---|',
    ...(topEvents.length ? topEvents.slice(0,8).map((e:any)=>`| ${String(e.date).slice(0,10)} | ${e.type==='transit'?'Transit':'Progression'} ${e.movingPoint} ${e.aspect} natal ${e.targetPoint} (orb ${Number(e.orb).toFixed(2)}°) | Mốc kích hoạt xu hướng | Quan sát phản ứng thực tế, ghi nhật ký | Kết luận vội, phán định mệnh |`) : ['| - | Chưa có dữ liệu timeline trong hệ thống | - | - | - |']),
    '',
    '## 11. Lời khuyên cho năm',
    '### Trọng tâm cần đầu tư',
    `Trọng tâm đáng đầu tư nhất năm ${year} là sự rõ ràng: rõ bạn đang muốn gì, rõ bạn đang phản ứng vì sợ mất hay vì thật sự phù hợp. ${topEvents[0] ? `Những mốc như ${topEvents[0].movingPoint} ${topEvents[0].aspect} ${topEvents[0].targetPoint} cho thấy năm có nhịp kích hoạt thật, nên càng cần giữ trung tâm.` : ''} ${conf(2)} *(SR+từ timeline nếu có)*`,
    '',
    '### Điều cần thận trọng',
    'Điều cần thận trọng không phải là "vận xấu", mà là thói quen suy đoán khi thiếu dữ liệu. Những lớp như profection, eclipse, lunation, ZR, quarti-solar chưa có trong hệ thống nên phải được ghi rõ là thiếu, không được bịa. ●●● *(nguyên tắc dữ liệu)*',
    '',
    '### Nhịp hành động trong năm',
    'Hãy đi theo nhịp quan sát và điều chỉnh. Trước mỗi mốc timeline, bạn có thể tự hỏi: điều gì đang được kích hoạt, mình đang phản ứng theo thói quen hay theo lựa chọn có ý thức? Sau mốc, hãy ghi lại điều thực sự xảy ra để đối chiếu. Đây là cách dùng Solar Return như một bản đồ nhịp sống, không phải một bản án định sẵn.',
    '',
    '## 12. Chuẩn bị cho năm sau',
    'Profection năm sau: Chưa có dữ liệu trong hệ thống. Khi kết thúc năm, nên lưu lại 3 chủ đề lặp lại nhiều nhất để đối chiếu với SR tiếp theo.',
    '',
    '## 13. Câu hỏi kiểm chứng',
    '- Mốc timeline nào trùng với thay đổi rõ nhất trong cảm xúc, công việc hoặc quan hệ của bạn?',
    '- Chủ đề Sun SR/Moon SR có xuất hiện lặp lại trong quyết định của bạn không?',
    '- Bạn đang dùng năm này để phản ứng, hay để chủ động sắp xếp lại ưu tiên?',
    '',
    '## 14. Ghi chú',
    '- Lá số Solar Return mô tả xu hướng của năm trên nền lá số natal, không quyết định sự kiện.',
    '- Chiêm tinh là hệ biểu tượng, chưa có bằng chứng khoa học về khả năng dự đoán.',
    '- Không thay thế tư vấn y tế, tâm lý, tài chính hay pháp lý.',
  ].join('\n');
}

export function renderAstroRule(input: AstroInterpretationRequest): string {
  return input.chart.chartType === 'solar-return' ? renderSR(input) : renderNatal(input);
}
