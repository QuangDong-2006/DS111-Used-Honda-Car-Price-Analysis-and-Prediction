# Từ điển dữ liệu · Honda_xe_cu.csv

18 cột từ tệp đầu vào và 7 cột mới đánh dấu bằng dấu ★. Cột km_driven đã được xử lý lại theo cờ thiếu. Các định nghĩa cần đối chiếu với nguồn được ghi rõ.

| Cột | Ý nghĩa và cách sử dụng |
|---|---|
| dong_csv ★ | Số dòng trong CSV đầu vào, tính tiêu đề là dòng 1. Dùng để truy vết. |
| price_vnd | Giá rao giả định, đồng. Không dùng để dự đoán price. |
| log_price | Logarit tự nhiên của price_vnd đã làm tròn. Loại khỏi đầu vào mô hình. |
| model | Dòng xe, có cả nhóm Khác. |
| variant | Phiên bản, giữ nhóm Không rõ. |
| year | Năm sản xuất dùng ghép nhóm với model. |
| xe_age | Tuổi tính theo mốc 2026, đơn vị năm. |
| km_driven | Quãng đường theo km. Đặt NaN khi km_thieu bằng 1. |
| km_thieu | Cờ 1 tạm hiểu là thiếu km, 0 là có số km. |
| gearbox | Loại hộp số. |
| fuel_type | Loại nhiên liệu theo nhãn trong tệp. |
| origin | Xuất xứ ghi trong dữ liệu. |
| body_type | Kiểu thân xe. |
| seats | Số chỗ ngồi. |
| color | Màu xe. |
| condition | Tình trạng, chỉ giữ Đã sử dụng. |
| co_dang_kiem | Cờ 0/1 liên quan đăng kiểm. Cần xác nhận ý nghĩa, không suy ra hiệu lực pháp lý. |
| region | Khu vực trong tin. |
| seller_type | Cửa hàng hoặc Cá nhân. |
| km_trong_tep ★ | Số km trước khi khôi phục NaN. Chỉ dùng đối chiếu. |
| price ★ | Giá chia 1.000.000, biến mục tiêu theo triệu đồng. |
| km_10k ★ | Số km chia 10.000, giữ NaN. |
| gia_bat_thuong ★ | Giá ngoài ngưỡng IQR. Chỉ dùng rà soát. |
| km_bat_thuong ★ | Km quan sát ngoài ngưỡng IQR. |
| cho_ngoi_hiem ★ | Số chỗ có tần suất dưới 2% trong dòng xe có ít nhất 20 tin. |

Các bảng rà soát bổ sung ở notebook 01 không thêm cột vào CSV dùng chung. `01_ra_soat_bo_sung.csv` ghi nghi vấn km quan sát dưới 100 hoặc dòng Khác; `01_nguong_ra_soat.csv` có cả ngưỡng IQR chung và theo dòng đủ 20 quan sát hợp lệ. Các bảng này không xác nhận bản ghi sai và không tự làm giảm số tin. `01_vai_tro_bien.csv` phân biệt 14 ứng viên với 8 biến M6 hiện dùng; `co_dang_kiem` chỉ là ứng viên có điều kiện, cần xác minh ý nghĩa trước khi sử dụng và diễn giải.
