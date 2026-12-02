export const metadata = { title: 'Điều khoản dịch vụ · Lá số Tử Vi', description: 'Điều khoản dịch vụ và Thỏa thuận người dùng Lá số Tử Vi' };

export default function TermsPage() {
  return (
    <>
      <header style={{ position: 'sticky', top: 0, zIndex: 50, background: 'var(--bg-0)', borderBottom: '1px solid var(--bdr)', padding: '14px 24px', display: 'flex', alignItems: 'center', gap: '16px' }}>
        <a href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: 'var(--tx-3)', textDecoration: 'none' }}>
          <span style={{ fontSize: '16px' }}>‹</span>
          <span>Quay lại trang chủ</span>
        </a>
        <div style={{ width: '1px', height: '20px', background: 'var(--bdr-med)' }} />
        <span style={{ fontSize: '12px', color: 'var(--ac)', letterSpacing: '0.2em' }}>Lá số Tử Vi</span>
      </header>
      <main style={{ maxWidth: 800, margin: '0 auto', padding: '60px 24px 80px', color: 'var(--tx-1)', lineHeight: 1.8 }}>
        <h1 style={{ fontSize: 28, fontWeight: 600, marginBottom: 8 }}>Điều khoản dịch vụ</h1>
        <p style={{ fontSize: 12, color: 'var(--tx-3)', marginBottom: 32 }}>Cập nhật lần cuối: Tháng 4 năm 2026</p>

      <h2 style={{ fontSize: 18, marginTop: 32, marginBottom: 12 }}>1. Tổng quan dịch vụ</h2>
      <p>Lá số Tử Vi (sau đây gọi là "nền tảng") cung cấp dịch vụ lập lá số và giải đoán dựa trên hệ thống Tử Vi Đẩu Số "Thiên Kỷ" của Nghê Hải Hạ. Mọi nội dung mệnh lý trên nền tảng này chỉ mang tính chất tham khảo, <strong>không cấu thành bất kỳ lời khuyên nào về y tế, đầu tư, pháp luật, tư vấn tâm lý hay quyết định trọng đại trong cuộc đời</strong>.</p>

      <h2 style={{ fontSize: 18, marginTop: 32, marginBottom: 12 }}>2. Quy chuẩn hành vi người dùng</h2>
      <p>Sử dụng nền tảng này đồng nghĩa với việc bạn đồng ý:</p>
      <ul style={{ paddingLeft: 24 }}>
        <li>Chỉ sử dụng nền tảng cho mục đích tham khảo cá nhân và hợp pháp</li>
        <li>Không lan truyền nội dung của nền tảng để bán thương mại, sao chép hoặc công bố công khai</li>
        <li>Không thực hiện các hành vi gây rối loạn hoạt động bình thường của nền tảng</li>
        <li>Thông tin ngày sinh cung cấp phải xác thực và hiệu lực; nền tảng không chịu trách nhiệm cho những sai lệch trong giải đoán do thông tin sai sót gây ra</li>
      </ul>

      <h2 style={{ fontSize: 18, marginTop: 32, marginBottom: 12 }}>3. Quyền sở hữu trí tuệ và Điều khoản cấm · Chống thu thập dữ liệu và huấn luyện AI</h2>
      <p style={{ background: 'rgba(168,50,40,0.06)', border: '1px solid rgba(168,50,40,0.2)', padding: 16, borderRadius: 8 }}>
        <strong>Tất cả nội dung mệnh lý, kho tri thức (bao gồm toàn bộ văn bản giải đoán của 14 Chính tinh × 12 Cung × Nam Nữ × Tứ Hóa × Đại hạn Lưu niên), thiết kế UI, phương án tích hợp thuật toán, kho hồ sơ mẫu của nền tảng này đều là nguyên bản hoặc được chỉnh lý hợp pháp.</strong><br/><br/>
        Nghiêm cấm các hành vi sau, người vi phạm sẽ bị truy cứu trách nhiệm bồi thường dân sự và hình sự:<br/>
        ① Thu thập nội dung nền tảng thông qua crawler, script tự động, gọi API hàng loạt hoặc bất kỳ phương tiện kỹ thuật nào khác;<br/>
        ② Sử dụng các bản giải đoán lá số, văn bản, dữ liệu phản hồi API do nền tảng tạo ra để **huấn luyện bất kỳ mô hình học máy nào** (bao gồm nhưng không giới hạn ở mô hình ngôn ngữ lớn, mô hình tạo mệnh lý, mô hình tạo văn bản, v.v.);<br/>
        ③ Chuyển bán, đăng tải nội dung do nền tảng tạo ra lên các trang web, ứng dụng, tài khoản truyền thông cá nhân khác;<br/>
        ④ Dịch ngược, sao chép, sửa đổi mã nguồn frontend hoặc backend của nền tảng và cung cấp dịch vụ tương tự dưới hình thức "tự doanh".<br/><br/>
        Văn bản xuất ra từ nền tảng có nhúng mã định danh truy vết, các nội dung sao chép / huấn luyện trái phép có thể bị phát hiện và truy nguồn. Nếu phát hiện vi phạm, nền tảng có quyền yêu cầu <strong>bồi thường vi phạm 1.000.000 Nhân dân tệ cho mỗi trường hợp</strong>, đồng thời bảo lưu quyền khởi kiện ra tòa và phối hợp với cơ quan công an điều tra.
      </p>

      <h2 style={{ fontSize: 18, marginTop: 32, marginBottom: 12 }}>4. Tuyên bố miễn trừ trách nhiệm</h2>
      <p>Nội dung mệnh lý của nền tảng dựa trên việc chỉnh lý tri thức Tử Vi Đẩu Số truyền thống và hệ thống của Nghê Hải Hạ, <strong>không đảm bảo chính xác 100%</strong>. Vận mệnh chịu ảnh hưởng chung của Thiên, Địa, Nhân tam tài, kết quả của nền tảng chỉ dùng làm tham khảo để hiểu rõ bản thân, người dùng nên nhìn nhận lý tính, không nên quá phụ thuộc vào bất kỳ phán đoán mệnh lý đơn lẻ nào.</p>
      <p>Nền tảng không chịu trách nhiệm pháp lý cho bất kỳ hậu quả nào phát sinh từ việc sử dụng nội dung của nền tảng (bao gồm nhưng không giới hạn ở sai lầm trong quyết định, ảnh hưởng tâm lý, thay đổi mối quan hệ, v.v.).</p>

      <h2 style={{ fontSize: 18, marginTop: 32, marginBottom: 12 }}>5. Thay đổi và Chấm dứt dịch vụ</h2>
      <p>Nền tảng bảo lưu quyền điều chỉnh, tạm dừng hoặc chấm dứt một phần hoặc toàn bộ dịch vụ bất cứ lúc nào. Các thay đổi quan trọng sẽ được thông báo cho người dùng qua thông báo trên trang web hoặc email.</p>

      <h2 style={{ fontSize: 18, marginTop: 32, marginBottom: 12 }}>6. Luật áp dụng và Giải quyết tranh chấp</h2>
      <p>Các điều khoản này áp dụng luật pháp của Cộng hòa Nhân dân Trung Hoa. Nếu xảy ra tranh chấp, hai bên nên thương lượng hữu nghị; nếu thương lượng không thành, sẽ đệ trình lên Tòa án nhân dân có thẩm quyền tại nơi đặt trụ sở chính của đơn vị vận hành nền tảng để giải quyết.</p>

      <h2 style={{ fontSize: 18, marginTop: 32, marginBottom: 12 }}>7. Thông tin liên hệ</h2>
      <p>Nếu có thắc mắc, vui lòng liên hệ qua WeChat chăm sóc khách hàng / Email được công bố trên nền tảng.</p>

        <p style={{ marginTop: 48, fontSize: 12, color: 'var(--tx-3)' }}>
          <a href="/privacy" style={{ color: 'var(--ac)' }}>Chính sách bảo mật</a> · <a href="/" style={{ color: 'var(--ac)' }}>Quay lại trang chủ</a>
        </p>
      </main>
    </>
  );
}