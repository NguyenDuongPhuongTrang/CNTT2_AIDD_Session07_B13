# Spec: Giới hạn đặt phòng trước

## Vấn đề
Có người giữ chỗ trước cả quý rồi không dùng.

## Phạm vi
- Làm: chỉ cho đặt trong khoảng một tháng tới; hiện lời báo khi vượt.
- Không làm: hạn mức theo người; duyệt ngoại lệ.
- Nếu muốn, thêm màn quản trị để đổi số ngày.

## Hành vi
Khi đặt phòng với ngày quá xa hoặc ngày đã qua, web từ chối và báo lỗi phù hợp.
Lịch đã đặt từ trước mà vượt giới hạn sẽ bị hủy hoặc giữ nguyên.

## Trường hợp biên
- Ngày cuối cùng của khoảng cho phép có thể được tính hoặc không.
- Đổi giờ một lịch không cần kiểm giới hạn vì ngày không đổi.
- Giới hạn được kiểm ở màn Đặt phòng.

## Tiêu chí nghiệm thu
1. Đặt một ngày trong khoảng cho phép thì thành công.
2. Đặt một ngày quá xa thì hệ thống xử lý hợp lý.
