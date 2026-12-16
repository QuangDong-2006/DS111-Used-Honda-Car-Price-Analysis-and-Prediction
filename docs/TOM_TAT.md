# DS111 · Bàn giao dự án Honda

## Hai câu hỏi nghiên cứu

1. Khi so cùng dòng xe và năm sản xuất, giá rao ở cửa hàng có cao hơn giá rao của cá nhân không?
2. Khi đã biết dòng và tuổi xe, số km và các thuộc tính khác giúp giảm sai số dự đoán giá bao nhiêu?

**Đơn vị quan sát** là một tin theo giả định làm việc. Tệp không có mã tin, ngày đăng hay giá giao dịch. Chưa thể xác nhận mỗi hàng là một xe duy nhất. Không suy diễn mức khấu hao của từng xe từ các tin khác nhau.

## 01 · Xử lý đã hoàn thành

Tệp gốc được cung cấp có tên `data_clean (1).csv`, đã qua tiền xử lý. Bản sao trong dự án mang tên `data/raw/data_clean.csv`. Notebook 01 kế thừa `DS111_Xu_ly_du_lieu.ipynb`, có thêm đường dẫn và lệnh xuất kết quả. Notebook 02 và 03 tách từ bản thử nghiệm `DS111_Honda.ipynb`.

| Quyết định | Bằng chứng và tác động |
|---|---|
| Chọn xe đã sử dụng | 717 dòng, 18 cột. Loại 60 xe mới theo condition, giữ 657 tin. Xe tuổi 0 vẫn có thể là xe cũ. |
| Giữ một đại diện cho mỗi nhóm trùng 18 cột | Có 9 dòng lặp trong toàn tệp và 8 trong mẫu xe cũ. Còn 649 tin, gồm 414 cửa hàng và 235 cá nhân. Trung vị từ 472 xuống 470 triệu đồng. |
| Khôi phục thiếu km theo cờ | Dù đầu vào không có NaN, 35 tin xe cũ còn lại có km_thieu bằng 1. Lưu số cũ để đối chiếu, đặt km_driven thành NaN. Còn 614 tin phân tích quãng đường. |
| Giữ “Không rõ” riêng | 226 tin thiếu phiên bản, 236 thiếu xuất xứ, 32 thiếu màu. Điền theo nhóm phổ biến có thể làm sai tỷ trọng. |
| Chuẩn hóa đơn vị | Giá tính theo triệu đồng, km_10k tính theo 10.000 km. Tuổi xe khớp 2026 trừ năm sản xuất. |
| Gắn cờ thay vì tự loại | Quy tắc 1,5 IQR phát hiện 3 giá cao và 12 số km cao. Hai City 7 chỗ và một Civic 4 chỗ có cấu hình hiếm. Một City được gắn hai cờ, tổng cộng 17 tin cần xem lại. |

Đầu ra là **649 dòng × 25 cột**. Danh sách 14 biến trong 01 là các biến đề xuất. Mô hình thử nghiệm M6 chỉ dùng 8 biến trong số đó.

## 02 · EDA đã chạy thử, cần hoàn thiện diễn giải

- CR-V, City và Civic có tổng cộng 505 tin. Tương quan Spearman giữa tuổi và giá là −0,710 (649 tin), giữa km và giá là −0,457 (614 tin). Tuổi và km cũng liên hệ với nhau (0,656).
- Trên toàn mẫu, trung vị cửa hàng là 507 triệu đồng, cá nhân là 420 triệu đồng. Hai nhóm có cơ cấu xe khác nhau.
- Khi yêu cầu mỗi dòng × năm có ít nhất 3 tin mỗi bên, còn 26 nhóm với 398 tin. Trên **cùng 398 tin**, chênh lệch trung bình cửa hàng trừ cá nhân là +11,72 triệu đồng trước chuẩn hóa và −3,65 triệu đồng khi dùng chung trọng số theo quy mô từng nhóm.
- Khoảng bootstrap 95% với 3.000 lần lấy mẫu là [−12,90, +4,97] triệu đồng. Khoảng này chứa 0 nên chưa đủ bằng chứng kết luận cửa hàng rao cao hơn. Chưa kiểm soát đầy đủ phiên bản, quãng đường và tình trạng thực tế. Đây là so sánh mô tả.

## 03 · Dự báo thử nghiệm

Bảy mô hình dùng chung 5 phần GroupKFold theo tổ hợp 8 đầu vào. Mỗi dự đoán được tạo ở lượt mà tin đó nằm ngoài tập huấn luyện. Việc gộp đặc trưng trùng nhau chưa loại trừ hoàn toàn các tin đăng lại.

| Random Forest | MAE (triệu đồng) |
|---|---:|
| M4 · Dòng và tuổi | 36,012 |
| M5 · Thêm km và cờ thiếu | 34,998 |
| M6 · Thêm phiên bản, nhiên liệu, khu vực và loại người bán | 31,903 |

Thêm km và cờ thiếu giảm MAE khoảng 1,01 triệu đồng. M6 giảm khoảng 4,11 triệu so với M4. Cần đánh giá thêm độ ổn định khi chọn mô hình. Chưa có kiểm thử độc lập theo thời gian.

## Việc còn mở theo thứ tự đề xuất

- [ ] Xác nhận nguồn, thời điểm lấy dữ liệu, cách nhận diện Honda, định nghĩa giá và các cờ km_thieu, co_dang_kiem. Mốc tuổi 2026 không chứng minh năm thu thập.
- [ ] Hoàn thiện 02 với biểu đồ giá theo km, xét tuổi và dòng xe. Kiểm tra độ nhạy khi tách 17 tin cần đối chiếu. Xem bảng 01_can_doi_chieu.csv.
- [ ] Rà lại hai tin Accord tại dòng CSV 306 và 637 có sai số trên 370 triệu. Nếu tiếp tục tinh chỉnh, dùng kiểm định chéo lồng nhau hoặc tập đánh giá độc lập mới.
- [ ] Viết báo cáo theo mẫu, lập slide, chuẩn bị demo và khai báo nguồn cùng phần AI hỗ trợ. Đề cương 8 trang là gợi ý.
