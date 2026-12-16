# Spec: Giới hạn thời lượng một lịch

## Vấn đề
Có người giữ phòng cả ngày rồi chỉ dùng một tiếng.

## Phạm vi
- Làm: mỗi lịch dài từ 15 phút đến 2 giờ, áp dụng khi **đặt mới** và khi **đổi giờ**.
- Không làm: hạn mức theo người; sửa các lịch đã đặt trước đây.

## Hành vi
Lịch quá ngắn hoặc quá dài thì không lưu, hiện lời báo nói rõ giới hạn.

## Tiêu chí nghiệm thu
1. Đặt 09:00-11:00 thì thành công; đặt 09:00-11:01 thì bị từ chối.
2. Đặt 09:00-09:15 thì thành công; đặt 09:00-09:14 thì bị từ chối.
3. Đổi giờ một lịch thành 08:00-12:00 thì bị từ chối, lịch cũ giữ nguyên.
