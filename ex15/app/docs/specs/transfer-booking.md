# Spec: Chuyển lịch cho đồng nghiệp

## Vấn đề
Người đặt phòng bận đột xuất hoặc bàn giao cuộc họp cho đồng nghiệp hiện phải hủy lịch rồi nhờ đồng nghiệp tự đặt lại, dễ bị người khác đặt mất phòng trong lúc chờ.

## Phạm vi
- **Làm:**
  - Cho phép chủ lịch bấm **"Chuyển lịch"** trên một thẻ lịch ở màn **Lịch của tôi** để chuyển sang đồng nghiệp khác.
  - Giữ nguyên phòng, ngày, khung giờ, nội dung cuộc họp; hủy mềm dòng cũ (`cancelled_at`) và tạo dòng mới cho chủ mới trong cùng giao dịch.
  - Từ chối chuyển nếu tên người nhận trống, trùng với chủ lịch hiện tại, hoặc người nhận đã có lịch chưa hủy khác trùng khung giờ (ở bất kỳ phòng nào).
  - Thêm bộ chọn **"Người dùng"** (mặc định `Nam`) ở phần đầu ứng dụng để kiểm tra lịch của cả người chuyển và người nhận, đồng thời đồng bộ người đặt mới.
- **Không làm:**
  - Luồng gửi lời mời chờ đồng nghiệp bấm Chấp nhận / Từ chối.
  - Chuyển hàng loạt nhiều lịch cùng lúc.
  - Gửi email hoặc tin nhắn thông báo thật.
  - Đăng nhập bằng mật khẩu hay phân quyền quản trị.

## Hành vi
1. Trên màn **Lịch của tôi**, mỗi thẻ lịch có nút **"Chuyển lịch"** bên cạnh **"Đổi giờ"** và **"Hủy lịch"**.
2. Bấm **"Chuyển lịch"** mở khung nhập ngay trên thẻ gồm ô chọn/nhập tên đồng nghiệp và nút **"Xác nhận chuyển"** (màu `#b3121b`, bo góc `8px`) cùng nút **"Đóng"**.
3. Khi bấm **"Xác nhận chuyển"**:
   - Nếu hợp lệ: lịch biến mất khỏi danh sách của người chuyển và xuất hiện trong danh sách của đồng nghiệp nhận.
   - Trong cơ sở dữ liệu: dòng cũ được ghi `cancelled_at` và `transferred_to`, đồng thời chèn dòng mới với `owner` là tên đồng nghiệp nhận.
4. Bộ chọn **"Người dùng"** trên đầu trang cho phép chuyển qua lại giữa các tên (ví dụ `Nam`, `Hà`, `Linh`) để xem danh sách lịch tương ứng và đặt lịch mới dưới tên đó.
5. Khi bấm **"Chuyển lịch"** trên một thẻ, nếu thẻ đó đang mở khung **"Đổi giờ"** hoặc xác nhận **"Hủy lịch"** thì tự đóng khung cũ lại để không mở chồng nhiều thao tác.

## Trường hợp biên
- **Giờ liền kề của người nhận:** Người nhận có lịch `13:30–14:30` và được chuyển một lịch `14:30–15:30` (khác phòng hoặc cùng phòng) không tính là trùng giờ; chuyển thành công.
- **Khoảng trắng và chữ hoa/thường:** Tên người nhận được cắt khoảng trắng hai đầu (`trim()`). Nếu sau khi cắt mà rỗng hoặc trùng với chủ lịch hiện tại (không phân biệt hoa/thường, ví dụ `"nam"` với `"Nam"`), máy chủ từ chối với lỗi `400`.
- **Lịch đã hủy hoặc không tồn tại:** Gọi chuyển một lịch đã có `cancelled_at` hoặc ID không tồn tại thì máy chủ trả `404` (`Không tìm thấy`).
- **Người nhận đặt phòng mới sau khi đổi góc nhìn:** Khi đổi bộ chọn **"Người dùng"** sang `Hà`, màn **Đặt phòng** mặc định đặt dưới tên `Hà` và màn **Lịch của tôi** tải `/api/bookings?owner=Hà`.

## Tiêu chí nghiệm thu
1. Chuyển thành công một lịch của `Nam` (ví dụ `Họp nhóm tuần`, Phòng Sen, `2026-12-14`, `09:00–10:00`) sang `Hà`; lịch biến mất ở danh sách của `Nam`, đổi bộ chọn **Người dùng** sang `Hà` thì thấy lịch đó.
2. Dữ liệu trong SQLite giữ lại dòng cũ của `Nam` (đã có `cancelled_at` và `transferred_to = 'Hà'`) và có dòng mới thuộc về `Hà` với cùng phòng, ngày, giờ, nội dung.
3. Chuyển cho tên rỗng/toàn khoảng trắng hoặc chuyển cho chính mình (`"Nam"` / `"nam"`) thì bị từ chối với thông báo lỗi rõ ràng.
4. Chuyển một lịch của `Nam` (trùng `13:30–14:30` ngày `2026-12-14`) sang `Hà` khi `Hà` đã có lịch `Phỏng vấn` lúc `13:30–14:30` ngày `2026-12-14` thì bị từ chối (`409`) và lịch gốc của `Nam` giữ nguyên.
5. Chuyển một lịch khung giờ liền kề (`14:30–15:30` ngày `2026-12-14`) sang `Hà` (người đang có lịch `13:30–14:30` cùng ngày) thì thành công.
6. Chuyển một lịch đã hủy trả lỗi `404`; mọi nút chính giữ màu `#b3121b`, bo góc `8px`, danh sách dùng thẻ không dùng bảng.
