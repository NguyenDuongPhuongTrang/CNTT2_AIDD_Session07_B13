# Spec: Danh sách chờ khi phòng kín (Bản đầu - Gọn)

## Vấn đề
Khi phòng họp đã có người đặt trong khung giờ mong muốn, người cần phòng không có chỗ ghi nhận nhu cầu để theo dõi và đặt lại ngay khi có người hủy lịch.

## Phạm vi
- **Làm:**
  - Cho phép đăng ký vào danh sách chờ khi đặt phòng bị trùng giờ ở màn **Đặt phòng**.
  - Ghi nhận đúng phòng, ngày, khung giờ bắt đầu–kết thúc, nội dung cuộc họp và người chờ vào cơ sở dữ liệu SQLite hiện có.
  - Xếp thứ tự ưu tiên theo thời gian đăng ký trước–sau (ai đăng ký trước được trước).
  - Giới hạn mỗi người tối đa **3 lượt chờ đang hoạt động**.
  - Hiển thị danh sách các lượt chờ của người dùng hiện tại dưới dạng thẻ ở màn **Lịch của tôi**, tự động đánh dấu **"Phòng đã trống"** khi toàn bộ khung giờ chờ không còn lịch nào trùng, kèm nút **"Đặt ngay"** và **"Hủy chờ"**.
- **Không làm:**
  - Tự động đặt phòng giúp người đầu hàng khi có người hủy.
  - Phân quyền khách VIP hay cho phép VIP chen lên đầu hàng.
  - Gửi email, tin nhắn thật hoặc nhắc lịch trước giờ họp 15 phút.
  - Báo khi phòng chỉ trống một phần khung giờ (ví dụ trống một nửa giờ).
  - Giữ chỗ độc quyền kèm bộ đếm thời gian hết hạn hay chuyển lượt tự động theo đồng hồ ngầm.

## Quy tắc nghiệp vụ đã chốt
1. **Không tự động đặt:** Khi phòng trống trở lại, hệ thống chỉ báo trạng thái trên giao diện web; người chờ tự bấm **"Đặt ngay"** nếu vẫn còn nhu cầu.
2. **Thứ tự FIFO:** Mọi người dùng bình đẳng, xếp hàng theo thứ tự `created_at` tăng dần. Không xử lý ưu tiên VIP.
3. **Khớp trọn vẹn khung giờ:** Một lượt chờ chỉ chuyển sang trạng thái sẵn sàng đặt khi **toàn bộ khoảng `[startTime, endTime]`** của lượt chờ đó không còn trùng với bất kỳ lịch chưa hủy (`cancelled_at IS NULL`) nào khác của cùng phòng và ngày.
4. **Giới hạn 3 lượt chờ:** Mỗi `owner` chỉ được có tối đa 3 lượt chờ đang hoạt động (chưa hủy và chưa chuyển thành lịch đặt). Nếu đã đủ 3 lượt, máy chủ từ chối và báo lỗi rõ ràng.
5. **Không xóa dữ liệu lịch sử:** Hủy chờ ghi nhận `cancelled_at` (không `DELETE` dòng), đồng bộ với quy ước hủy lịch đặt của dự án.

## Hành vi
1. Ở màn **Đặt phòng** (`BookingForm`), khi người dùng gửi form mà phòng đã có lịch trùng giờ (lỗi `409`), giao diện hiện thông báo kèm nút **"Đăng ký chờ"** cho đúng phòng, ngày, giờ và nội dung vừa nhập.
2. Bấm **"Đăng ký chờ"**:
   - Hợp lệ thì lưu lượt chờ với trạng thái đang chờ và báo **"Đã thêm vào danh sách chờ"**.
   - Nếu đã có một lượt chờ đang hoạt động của chính người đó cho cùng phòng, ngày, khung giờ thì từ chối và báo **"Bạn đã đăng ký chờ khung giờ này rồi"**.
   - Nếu người đó đã có đủ 3 lượt chờ đang hoạt động thì từ chối và báo **"Mỗi người chỉ được chờ tối đa 3 chỗ"**.
3. Ở màn **Lịch của tôi** (`MyBookings`), phía dưới danh sách lịch đã đặt có mục **Danh sách chờ của tôi** trình bày bằng thẻ.
   - Mỗi thẻ hiển thị: nội dung cuộc họp, tên phòng, ngày (`Thứ Hai, 14/12`), khung giờ (`09:00–10:00`), vị trí xếp hàng (`#1`, `#2`, ... trong cùng phòng–ngày–khung giờ nếu đang chờ) và trạng thái:
     - **Đang chờ** khi khung giờ vẫn còn lịch đặt trùng.
     - **Phòng đã trống** khi không còn lịch chưa hủy nào trùng vào khung giờ đó (kể cả do chủ lịch cũ **Hủy lịch** hoặc **Đổi giờ** ra khỏi khung giờ cũ).
   - Thẻ ở trạng thái **Phòng đã trống** có nút **"Đặt ngay"** (màu `#b3121b`) và **"Hủy chờ"**.
   - Thẻ ở trạng thái **Đang chờ** có nút **"Hủy chờ"**.
4. Khi bấm **"Đặt ngay"**:
   - Máy chủ tạo lịch đặt mới theo đúng thông tin lượt chờ (kiểm tra lại trùng lịch tại thời điểm bấm), đồng thời đánh dấu lượt chờ là đã hoàn tất (không còn tính vào hạn mức 3 lượt chờ).
   - Nếu ngay trước đó có người khác đã đặt mất khung giờ này, máy chủ trả về lỗi trùng giờ và lượt chờ giữ nguyên ở trạng thái đang chờ.
5. Khi bấm **"Hủy chờ"**: ghi `cancelled_at`, thẻ biến mất khỏi danh sách chờ đang hoạt động và giải phóng 1 suất trong hạn mức 3 lượt.

## Trường hợp biên
- Lịch đặt ở khung giờ liền kề (ví dụ lịch hiện có `09:00–10:00`, người chờ đăng ký `10:00–11:00`) không tính là trùng; vẫn đặt thẳng bình thường, không cần đăng ký chờ.
- Một khung giờ chờ `09:00–11:00` bị vướng 2 lịch (`09:00–10:00` và `10:00–11:00`): nếu chỉ lịch `09:00–10:00` bị hủy, phòng mới trống nửa giờ nên trạng thái vẫn là **Đang chờ** (không báo trống). Chỉ khi lịch `10:00–11:00` cũng được hủy/đổi giờ thì mới chuyển sang **Phòng đã trống**.
- Đổi giờ (`reschedule`) làm lịch cũ rời khỏi khung giờ đang chờ cũng giúp khung giờ đó hết trùng và hiển thị **Phòng đã trống** tương tự như hủy lịch.
- Lượt chờ đã hủy hoặc đã đặt thành công không tính vào giới hạn 3 lượt chờ đang hoạt động.

## Tiêu chí nghiệm thu
1. Cho **Phòng Trúc** ngày `2026-12-14` đã có lịch `13:30–14:30` của Hà; khi Nam đặt `Phòng Trúc`, `2026-12-14`, `13:30–14:30` thì bị từ chối đặt và thấy nút **"Đăng ký chờ"**. Bấm đăng ký chờ thành công, thẻ chờ xuất hiện ở màn **Lịch của tôi** với trạng thái **Đang chờ**.
2. Tiếp theo tiêu chí 1, khi lịch `13:30–14:30` của Phòng Trúc bị hủy (hoặc đổi sang giờ khác), tải lại màn **Lịch của tôi** của Nam thấy thẻ chuyển sang **Phòng đã trống** kèm nút **"Đặt ngay"**. Bấm **"Đặt ngay"** tạo lịch đặt thành công và thẻ chuyển khỏi danh sách chờ.
3. Cho Nam đang chờ khung giờ `09:00–11:00` khi có hai lịch `09:00–10:00` và `10:00–11:00`; nếu chỉ hủy lịch `09:00–10:00` thì trạng thái vẫn là **Đang chờ** (không báo trống nửa giờ).
4. Nam đăng ký chờ 3 lượt khác nhau thành công; khi đăng ký lượt thứ 4 thì máy chủ trả về lỗi và không tạo thêm lượt chờ. Sau khi bấm **"Hủy chờ"** 1 lượt, Nam đăng ký được lượt mới.
5. Nam đăng ký chờ cùng một phòng, ngày, khung giờ thêm lần nữa khi lượt cũ chưa hủy thì bị từ chối với thông báo trùng lượt chờ.
6. Không có bất kỳ tính năng VIP, tự động đặt ngầm, hay gửi email nhắc trước 15 phút nào được thêm vào hệ thống.

