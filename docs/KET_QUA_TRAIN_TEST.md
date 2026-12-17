# Kết quả huấn luyện và đánh giá Random Forest

Đồ án dự đoán **giá rao xe Honda cũ**, đơn vị triệu đồng. Mẫu có **649 tin** sau khi loại 60 tin xe mới và 8 bản ghi trùng hoàn toàn. Đơn vị quan sát là tin đăng.

## Thiết lập thí nghiệm

- **Random Forest** dùng 400 cây, tối thiểu 2 tin tại mỗi lá và seed 111.
- Mô hình nhận **tám đầu vào** gồm dòng xe, tuổi xe, số km, cờ thiếu km, phiên bản, nhiên liệu, khu vực và loại người bán. `price` là mục tiêu. Pipeline loại giá gốc, log giá và cờ dựa trên giá khỏi đầu vào.
- Mỗi lượt học **trung vị km và mã hóa one-hot** trên phần huấn luyện. Các mức phân loại có dưới 5 tin huấn luyện được gom vào nhóm hiếm.
- [Bộ chia nhóm 5 phần](../outputs/tables/03_phan_chia.csv) giữ các tin giống nhau trên cả tám đầu vào trong cùng một phần. Mỗi lượt huấn luyện trên bốn phần, đánh giá trên phần còn lại. Tổng hợp dự đoán ngoài phần huấn luyện (OOF) có đúng một dự đoán cho mỗi tin.

## Kết quả train và test

Chỉ số **train** được tính tại máy từ lần chạy lại cùng pipeline và cùng bộ chia. Dự đoán OOF từ lần chạy lại khớp từng tin với Kaggle trong sai số số học. Chỉ số **test** dưới đây lấy từ lần chạy Kaggle CPU bản 1. Test trong bảng là phần giữ lại của kiểm định chéo.

| Phạm vi | MAE (triệu đồng) | RMSE (triệu đồng) | R² |
| --- | ---: | ---: | ---: |
| Train, trung bình chỉ số 5 lượt | 16,91 | 25,21 | 0,985 |
| Test, gộp 649 dự đoán OOF | 31,40 | 45,61 | 0,950 |

| Phần | Số tin train | Số tin test | MAE train (triệu đồng) | MAE test (triệu đồng) | RMSE test (triệu đồng) | R² test |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | 519 | 130 | 17,05 | 32,24 | 48,04 | 0,944 |
| 2 | 519 | 130 | 16,58 | 34,25 | 44,87 | 0,959 |
| 3 | 519 | 130 | 16,41 | 31,87 | 51,51 | 0,919 |
| 4 | 519 | 130 | 17,08 | 28,91 | 41,42 | 0,959 |
| 5 | 520 | 129 | 17,43 | 29,71 | 41,31 | 0,959 |

MAE train thấp hơn test vì các tin train đã được dùng để fit mô hình. Để báo cáo năng lực dự báo, dùng **MAE test OOF 31,40 triệu đồng**. Mốc dự đoán bằng trung vị của từng tập train đạt MAE test **166,99 triệu đồng** trên cùng bộ chia. Random Forest giảm MAE **81,2%** so với mốc này.

## Sai số theo khoảng giá

| Giá rao thực (triệu đồng) | Số tin | MAE (triệu đồng) | Dự đoán trừ giá rao, trung bình (triệu đồng) |
| --- | ---: | ---: | ---: |
| Dưới 300 | 138 | 26,47 | +15,52 |
| 300 đến dưới 500 | 219 | 25,37 | +4,14 |
| 500 đến dưới 800 | 247 | 33,71 | −4,51 |
| Từ 800 | 45 | 63,16 | −44,66 |

Nhóm từ 800 triệu đồng có sai số lớn nhất và xu hướng dự đoán thấp. Mẫu có ít tin ở khoảng giá này, nên cần thêm dữ liệu để đánh giá ổn định hơn.

## Đóng góp của các đặc trưng

Trong [thử nghiệm bỏ cột](../outputs/model/random_forest/eda_bo_tung_cot.csv), giữ cùng Random Forest và cùng bộ chia rồi chạy lại toàn bộ tiền xử lý cho mỗi kịch bản. Đủ 8 biến có MAE 31,40 triệu đồng. Bỏ dòng xe làm MAE tăng **67,02 triệu đồng**, bỏ tuổi xe làm tăng **44,75 triệu đồng**, bỏ phiên bản làm tăng **2,49 triệu đồng**. Bỏ cả km và cờ thiếu km làm MAE tăng **0,22 triệu đồng**. Đây là mức thay đổi trên cấu hình và bộ chia đã dùng.

## Tái lập và giới hạn

Chạy [notebook dự đoán](../notebooks/03_Du_doan_gia.ipynb) với [dữ liệu đã xử lý](../data/processed/Honda_xe_cu.csv) và [bộ chia nhóm](../outputs/tables/03_phan_chia.csv). Notebook ghi chỉ số train/test theo phần vào `chi_so_theo_phan.csv` và ghi chỉ số tổng hợp vào `chi_so.json`. Lần chạy Kaggle dùng scikit-learn 1.6.1. Lần tái lập train tại máy dùng scikit-learn 1.8.0.

Năm phần đánh giá lấy từ cùng nguồn tin. Chưa có mẫu độc lập theo thời gian và thiếu mã xe để phát hiện đầy đủ tin đăng lại. Kết quả phản ánh sai số đối với **giá rao trong mẫu**.
