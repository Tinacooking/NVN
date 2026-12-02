export const metadata = { title: 'Chính sách bảo mật · Tử Vi Mệnh Bàn', description: 'Chính sách bảo mật Tử Vi Mệnh Bàn' };

export default function PrivacyPage() {
  return (
    <>
      <header style={{ position: 'sticky', top: 0, zIndex: 50, background: 'var(--bg-0)', borderBottom: '1px solid var(--bdr)', padding: '14px 24px', display: 'flex', alignItems: 'center', gap: '16px' }}>
        <a href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: 'var(--tx-3)', textDecoration: 'none' }}>
          <span style={{ fontSize: '16px' }}>‹</span>
          <span>Quay lại trang chủ</span>
        </a>
        <div style={{ width: '1px', height: '20px', background: 'var(--bdr-med)' }} />
        <span style={{ fontSize: '12px', color: 'var(--ac)', letterSpacing: '0.2em' }}>Tử Vi Mệnh Bàn</span>
      </header>
      <main style={{ maxWidth: 800, margin: '0 auto', padding: '60px 24px 80px', color: 'var(--tx-1)', lineHeight: 1.8 }}>
        <h1 style={{ fontSize: 28, fontWeight: 600, marginBottom: 8 }}>Chính sách bảo mật</h1>
        <p style={{ fontSize: 12, color: 'var(--tx-3)', marginBottom: 32 }}>Cập nhật lần cuối: Tháng 4 năm 2026</p>

      <h2 style={{ fontSize: 18, marginTop: 32, marginBottom: 12 }}>1. Thông tin chúng tôi thu thập</h2>
      <p>Để cung cấp dịch vụ lập lá số và giải đoán Tử Vi Mệnh Bàn, chúng tôi có thể thu thập các thông tin sau:</p>
      <ul style={{ paddingLeft: 24 }}>
        <li><strong>Thông tin lá số cần thiết</strong>：Họ tên (tùy chọn), ngày tháng năm sinh dương lịch, giờ sinh, giới tính, kinh độ nơi sinh</li>
        <li><strong>Thông tin tài khoản (sau khi đăng ký)</strong>：Số điện thoại (dùng để xác thực SMS và dịch vụ hội viên)</li>
        <li><strong>Thông tin tương tác</strong>：Các lượt nhấp chuột, duyệt web, lịch sử lá số của bạn trên trang web</li>
        <li><strong>Thông tin phản hồi</strong>：Đánh giá "Đúng / Không đúng" và phản hồi bằng văn bản của bạn đối với nội dung giải đoán</li>
        <li><strong>Thông tin thanh toán</strong>：Khi mua gói hội viên hoặc dịch vụ đơn lẻ, việc thanh toán được xử lý qua bên thứ ba (Alipay / WeChat Pay), nền tảng này không lưu trữ số thẻ hoặc mật khẩu đầy đủ</li>
      </ul>

      <h2 style={{ fontSize: 18, marginTop: 32, marginBottom: 12 }}>2. Cách chúng tôi sử dụng thông tin</h2>
      <ul style={{ paddingLeft: 24 }}>
        <li>Thông tin lá số chỉ được sử dụng cho lần giải đoán này và lưu trữ trong lịch sử lá số dưới tài khoản của bạn</li>
        <li>Số điện thoại được sử dụng để đăng ký, đăng nhập và thông báo đơn hàng</li>
        <li>Thông tin phản hồi được sử dụng để liên tục cải thiện chất lượng nội dung mệnh lý (phân tích tổng hợp sau khi đã ẩn danh)</li>
        <li>Dữ liệu tổng hợp có thể được sử dụng để nghiên cứu ngành và tối ưu hóa nền tảng</li>
      </ul>

      <h2 style={{ fontSize: 18, marginTop: 32, marginBottom: 12 }}>3. Chia sẻ thông tin và bên thứ ba</h2>
      <p>Ngoại trừ các trường hợp sau, chúng tôi sẽ không chia sẻ thông tin cá nhân của bạn với bên thứ ba:</p>
      <ul style={{ paddingLeft: 24 }}>
        <li>Nhà cung cấp dịch vụ thanh toán (Alipay / WeChat Pay): Xử lý quyết toán đơn hàng</li>
        <li>Nhà cung cấp dịch vụ SMS (như Alibaba Cloud SMS): Gửi mã xác thực</li>
        <li>Nhà cung cấp dịch vụ đám mây (như Vercel / Cloudflare / Alibaba Cloud): Hạ tầng kỹ thuật</li>
        <li>Dịch vụ giải đoán AI (như Anthropic Claude): Xử lý các cuộc hội thoại "truy vấn tự do" của bạn (đã được ẩn danh)</li>
        <li>Cơ quan tư pháp hoặc bộ phận chính phủ dựa trên yêu cầu hợp pháp của pháp luật và quy định</li>
      </ul>

      <h2 style={{ fontSize: 18, marginTop: 32, marginBottom: 12 }}>4. An toàn thông tin</h2>
      <p>Chúng tôi áp dụng các biện pháp kỹ thuật và quản lý phổ biến trong ngành để bảo vệ thông tin của bạn (mã hóa truyền tải HTTPS, lưu trữ mã hóa cơ sở dữ liệu, kiểm soát quyền truy cập, v.v.). Tuy nhiên, xin lưu ý rằng việc truyền tải qua Internet không thể đảm bảo an toàn 100%.</p>

      <h2 style={{ fontSize: 18, marginTop: 32, marginBottom: 12 }}>5. Quyền lợi của bạn</h2>
      <ul style={{ paddingLeft: 24 }}>
        <li><strong>Truy vấn</strong>：Có thể xem tất cả lịch sử lá số và đơn hàng của bạn thông qua trung tâm tài khoản</li>
        <li><strong>Xóa bỏ</strong>：Liên hệ bộ phận chăm sóc khách hàng để xóa lá số chỉ định dưới tài khoản / hủy tài khoản</li>
        <li><strong>Xuất dữ liệu</strong>：Có thể yêu cầu xuất toàn bộ dữ liệu cá nhân của bạn</li>
      </ul>

      <h2 style={{ fontSize: 18, marginTop: 32, marginBottom: 12 }}>6. Cookie và lưu trữ cục bộ</h2>
      <p>Trang web này sử dụng cookie / localStorage để: lưu sở thích chủ đề tối/sáng, lịch sử lá số gần đây, trạng thái đăng nhập hội viên. Bạn có thể tắt tính năng này trong cài đặt trình duyệt, nhưng một số chức năng có thể bị ảnh hưởng.</p>

      <h2 style={{ fontSize: 18, marginTop: 32, marginBottom: 12 }}>7. Vị thành niên</h2>
      <p>Nội dung mệnh lý trên nền tảng này dành cho người dùng trưởng thành trên 18 tuổi. Người vị thành niên vui lòng sử dụng dưới sự đồng ý của người giám hộ và không được sử dụng kết quả giải đoán cho các quyết định quan trọng trong cuộc đời.</p>

      <h2 style={{ fontSize: 18, marginTop: 32, marginBottom: 12 }}>8. Thay đổi chính sách</h2>
      <p>Chính sách này có thể được cập nhật không định kỳ. Các thay đổi quan trọng sẽ được thông báo một cách rõ rệt. Việc tiếp tục sử dụng đồng nghĩa với việc bạn đồng ý với phiên bản đã cập nhật.</p>

        <p style={{ marginTop: 48, fontSize: 12, color: 'var(--tx-3)' }}>
          <a href="/terms" style={{ color: 'var(--ac)' }}>Điều khoản dịch vụ</a> · <a href="/" style={{ color: 'var(--ac)' }}>Quay lại trang chủ</a>
        </p>
      </main>
    </>
  );
}