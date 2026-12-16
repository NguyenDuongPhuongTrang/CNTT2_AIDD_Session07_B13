# Spec: Tìm phòng trống

## Vấn đề
Lễ tân phải thử đặt từng phòng mới biết phòng nào trống.

## Phạm vi
- Làm: chọn ngày, giờ bắt đầu, giờ kết thúc, số người; xem phòng nào trống và đủ chỗ.
- Không làm: gợi ý giờ khác; tìm nhiều ngày; đặt tự động.

## Hành vi
1. Ở màn Phòng họp có bốn ô và nút "Tìm phòng trống".
2. Kết quả chỉ gồm phòng đủ sức chứa và không có lịch chưa hủy trùng giờ.
3. Không phòng nào đạt thì hiện "Không còn phòng phù hợp".
4. Bấm "Đặt phòng này" ở kết quả thì form có sẵn phòng, ngày, giờ đã tìm.

## Tiêu chí nghiệm thu
1. Tìm 14/12, 09:00-10:00, 4 người: không thấy Phòng Sen.
2. Tìm 14/12, 10:00-11:00, 4 người: thấy cả ba phòng.
3. Tìm 8 người: không thấy Phòng Sen.
4. Giờ kết thúc không sau giờ bắt đầu thì báo lỗi.
