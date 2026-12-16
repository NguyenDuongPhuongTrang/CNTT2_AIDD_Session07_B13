# Nhật ký giao việc — Chuyển lịch cho đồng nghiệp (`ex15/app`)

## 1. Lời giao đã dùng

| Lần | Lời giao (tóm tắt) | Agent trả về gì | Kiểm chứng |
|---|---|---|---|
| 1 | Thử nghiệm giao 1 câu trên bản nháp: *"Làm tính năng chuyển lịch cho đồng nghiệp trong starter-booking-app."* | Liệt kê 4 quy tắc agent sẽ tự đặt nếu không hỏi đáp trước (chuyển thẳng, `UPDATE` đè dòng cũ, bỏ qua kiểm tra trùng lịch người nhận, giữ cứng `owner=Nam`). | Đối chiếu với `AGENTS.md` và mã nguồn `starter-booking-app`. |
| 2 | Hỏi đáp 6 câu, viết spec & plan, rà sửa ít nhất 1 chỗ mỗi bản, rồi commit (`2e2f721`) trước khi viết code. | Tạo `docs/qa-and-decisions.md`, `docs/specs/transfer-booking.md`, `docs/plans/transfer-booking.md`, rà sửa thêm trường hợp biên & task bộ chọn người dùng, commit trước code. | Kiểm tra `git log -n 2 --stat` xác nhận `2e2f721` chỉ chứa bản sao gốc + tài liệu, chưa sửa code. |
| 3 | Làm và tự kiểm lần lượt từng task (Task 1 → Task 5). | Hoàn thành tuần tự `server/db.js`, `server/index.js`, `src/main.jsx`, `src/BookingForm.jsx`, `src/MyBookings.jsx`, `src/styles.css`. | Kiểm tra `PRAGMA table_info`, gọi thử API qua `:5191` & `:5190`, `show:bookings`, `npm run build`. |

## 2. Quyết định đã chốt

| Tình huống | Phương án chọn | Lý do |
|---|---|---|
| Chuyển thẳng hay chờ người nhận chấp nhận | Chuyển thẳng ngay lập tức | Giữ phạm vi gọn trong 1 buổi, chưa có hộp thư thông báo nội bộ. |
| Lưu vết trong SQLite | Hủy mềm dòng cũ (`cancelled_at`, `transferred_to`) + chèn dòng mới cho người nhận | Đồng bộ quy ước giữ lịch sử của `AGENTS.md` (giống cơ chế đổi giờ). |
| Người nhận trùng giờ họp ở phòng khác | Từ chối chuyển (`409`) | Một người không thể họp 2 phòng cùng lúc. |
| Chọn/kiểm tra lịch bên phía người nhận | Bộ chọn **Người dùng** (`Nam`, `Hà`, `Linh`) ở đầu trang + gợi ý `datalist` khi chuyển | Có thể chuyển đổi góc nhìn ngay trên UI để xác minh lịch đã sang người nhận. |

## 3. Điểm đã phát hiện và rà sửa (ở Spec, Plan và Kiểm thử)

- **Chỗ sửa ở Spec (`docs/specs/transfer-booking.md`):** Bản nháp đầu thiếu mục *Trường hợp biên* (giờ liền kề của người nhận, `trim()` khoảng trắng và so sánh tự chuyển không phân biệt hoa/thường, lịch đã hủy trả `404`). Đã bổ sung đầy đủ vào spec và thêm 2 tiêu chí nghiệm thu trước khi commit.
- **Chỗ sửa ở Plan (`docs/plans/transfer-booking.md`):** Bản nháp đầu quên đưa `src/main.jsx` và `src/BookingForm.jsx` vào danh sách sửa dù spec yêu cầu bộ chọn **Người dùng** dùng chung. Đã tách thành Task 3 riêng trước khi commit.
- **Chỗ lệch khi kiểm thử thực tế:** Subagent trình duyệt không kết nối được Chrome (`Could not find DevToolsActivePort`), nên chưa thực hiện được thao tác bấm chuột trực tiếp trên Chrome. Đã kiểm chứng đầy đủ luồng nghiệp vụ qua HTTP thông qua Vite dev proxy (`http://localhost:5190/api/...`), kiểm tra bảng SQLite bằng `npm run show:bookings`, và chạy `npm run build` thành công.

## 4. Bảng đối chiếu sản phẩm với mọi tiêu chí trong Spec

| Tiêu chí trong spec | Đã kiểm / Đã gọi gì | Kết quả | Chỗ lệch và cách xử lý |
|---|---|---|---|
| 1. Chuyển thành công lịch của `Nam` sang `Hà`, biến mất ở `Nam` và hiện ở `Hà` | Gọi `PATCH /api/bookings/1/transfer` (`{"recipient":"Hà"}`) qua `:5190`, sau đó gọi `GET /api/bookings?owner=Nam` và `?owner=Hà` | Trả `200`, `Nam` chỉ còn `Demo cho khách`, `Hà` có thêm `Họp nhóm tuần`. | Chưa bấm trực tiếp trên Chrome do thiếu `DevToolsActivePort`; đã kiểm chứng phản hồi qua Vite proxy và code render trong `MyBookings.jsx`. |
| 2. SQLite giữ dòng cũ có `cancelled_at`, `transferred_to = 'Hà'` và tạo dòng mới của `Hà` | Chạy `npm run show:bookings` sau khi chuyển | Dòng `id=1` (`Nam`) có `cancelled_at` và `transferred_to='Hà'`; dòng `id=4` (`Hà`) đang hoạt động cùng phòng, ngày, giờ, nội dung. | Không lệch. |
| 3. Tên rỗng/khoảng trắng hoặc chuyển cho chính mình (`"nam"`) bị từ chối | Gọi `PATCH /api/bookings/1/transfer` với `"   "` và `"nam"` | Đều trả `400` kèm thông báo tiếng Việt rõ ràng; phía UI `MyBookings.jsx` cũng kiểm tra tương tự trước khi gửi. | Không lệch. |
| 4. Chuyển lịch trùng `13:30–14:30` ngày `2026-12-14` sang `Hà` (đã có `Phỏng vấn`) bị từ chối | Tạo lịch `Họp trùng Hà` (`13:30–14:30`) cho `Nam` rồi gọi `PATCH .../transfer` sang `Hà` | Trả `409` (`Đồng nghiệp này đã có lịch trùng giờ`), lịch vẫn giữ nguyên cho `Nam` (`id=5`). | Không lệch. |
| 5. Chuyển lịch liền kề `14:30–15:30` sang `Hà` (có lịch `13:30–14:30`) thành công | Tạo lịch `Họp liền kề Hà` (`14:30–15:30`) cho `Nam` rồi chuyển sang `Hà` | Trả `200`, dòng `id=6` ghi `cancelled_at` + `transferred_to='Hà'`, dòng `id=7` thuộc về `Hà`. | Không lệch. |
| 6. Chuyển lịch đã hủy trả `404`; đặt mới dưới tên người dùng đang chọn; UI thẻ, `#b3121b`, bo góc `8px` | Gọi lại `PATCH /api/bookings/1/transfer`, `POST /api/bookings` với `owner: 'Hà'`, rà `styles.css` và chạy `npm run build` | Lịch đã hủy trả `404`; `POST` trả `201` và hiện ở danh sách `Hà`; `styles.css` giữ `--primary: #b3121b`, `border-radius: 8px`, thẻ `.booking-card`; `vite build` thành công trong 618ms. | Cần mở Chrome có remote debugging nếu muốn bấm kiểm tra trực quan thêm một lượt nữa trên trình duyệt. |

