# Plan: Giới hạn thời lượng

| Task | File sẽ sửa | Kết quả mong đợi | Cách kiểm |
|---|---|---|---|
| 1 | server/duration.js | hàm kiểm thời lượng | gọi hàm với 14, 15, 120, 121 phút |
| 2 | server/index.js | đặt mới và đổi giờ đều kiểm | đặt thử 3 giờ, thấy bị từ chối |
| 3 | không sửa | build sạch | `npm run build` |
