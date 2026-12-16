# Hỏi đáp & Quyết định nghiệp vụ: Chuyển lịch cho đồng nghiệp

## 1. Thử nghiệm giao một câu trên bản nháp
- **Câu giao giả định:** *"Làm tính năng chuyển lịch cho đồng nghiệp trong starter-booking-app."*
- **4 quy tắc agent sẽ tự đặt nếu không hỏi trước:**
  1. Tự đặt cơ chế chuyển thẳng ngay lập tức thay vì chờ đồng nghiệp chấp nhận.
  2. Tự đặt cách lưu DB bằng `UPDATE bookings SET owner = ?` trực tiếp trên dòng cũ, làm mất lịch sử ai đã từng đặt ban đầu.
  3. Tự bỏ qua kiểm tra xem người nhận có đang bị trùng lịch họp khác ở cùng khung giờ đó hay không.
  4. Tự giữ nguyên `owner=Nam` cố định trong `MyBookings.jsx`, khiến không kiểm chứng được lịch đã chuyển sang màn hình của người nhận.

## 2. Hỏi đáp chốt nghiệp vụ (6 câu — 4 tình huống nhiều cách xử lý)

| STT | Câu hỏi | Các cách xử lý | Chốt phương án | Lý do |
|---|---|---|---|---|
| 1 | Khi bấm chuyển lịch cho đồng nghiệp, lịch có chuyển ngay hay phải chờ đồng nghiệp bấm Chấp nhận / Từ chối? | A. Chuyển thẳng ngay<br>B. Chờ đồng nghiệp xác nhận nhận lịch | **A. Chuyển thẳng ngay** | Bản đầu giữ luồng gọn trong 1 buổi, chưa cần hộp thư chờ duyệt hay thông báo real-time. |
| 2 | Dữ liệu trong bảng `bookings` lưu vết thế nào khi chuyển lịch? | A. Ghi đè trực tiếp cột `owner`<br>B. Hủy dòng cũ (`cancelled_at`) và thêm dòng mới cho người nhận | **B. Hủy dòng cũ (`cancelled_at`) + thêm dòng mới** (có cột `transferred_from` / `transferred_to` hoặc ghi nhận nối vết) | Đồng bộ với quy ước của dự án trong `AGENTS.md`: không xóa hoặc mất vết lịch cũ; đổi lịch thì hủy dòng cũ và thêm dòng mới. |
| 3 | Nếu đồng nghiệp nhận lịch đã có một lịch khác (ở bất kỳ phòng nào) trùng khung giờ đó thì sao? | A. Vẫn cho chuyển<br>B. Cảnh báo nhưng cho chuyển<br>C. Từ chối chuyển | **C. Từ chối chuyển (trả `409`)** | Một người không thể họp hai nơi cùng một lúc; tránh tạo lịch ảo gây xung đột. |
| 4 | Nhập tên người nhận bằng cách nào và xử lý tên không hợp lệ ra sao? | A. Chỉ chọn từ danh sách cố định<br>B. Chọn nhanh từ danh sách gợi ý hoặc nhập tên; chặn tên rỗng và tự chuyển cho chính mình | **B. Danh sách gợi ý + nhập tên; chặn rỗng và tự chuyển cho mình (`400`)** | Dữ liệu hiện tại chưa có bảng `users`, cột `owner` là `TEXT`; cho chọn nhanh các tên sẵn có (`Nam`, `Hà`, `Linh`) hoặc gõ tên mới nhưng không được rỗng hay trùng chủ lịch. |
| 5 | Làm sao kiểm tra được lịch sau khi chuyển sang đồng nghiệp trên UI? | A. Giữ nguyên chỉ xem `Nam`<br>B. Thêm bộ chọn người đang xem ở thanh đầu ứng dụng | **B. Thêm bộ chọn người đang xem** (mặc định `Nam`) | Có thể chuyển qua xem lịch của `Hà` hoặc `Linh` ngay trên UI để xác minh lịch đã sang đúng người và đặt mới dưới tên người đó. |
| 6 | Những gì không làm ở bản đầu? | — | Chuyển nhiều lịch cùng lúc; gửi email/tin nhắn thật báo cho người nhận; bước xin duyệt nhận lịch; phân quyền đăng nhập mật khẩu. | Giữ phạm vi đủ gọn, dùng dữ liệu cục bộ sẵn có, không dịch vụ trả phí. |

