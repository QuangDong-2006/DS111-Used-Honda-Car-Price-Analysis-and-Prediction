# DS111 · Phân tích và dự đoán giá rao ô tô Honda đã qua sử dụng

Đồ án tìm hiểu vì sao giá rao khác nhau giữa các tin đăng Honda cũ và đánh giá mức độ chính xác khi ước lượng giá cho một tin khác. Đơn vị quan sát là **một tin đăng**. Tệp thiếu mã tin và ngày đăng nên chưa xác định được số xe duy nhất, biến động giá theo thời gian hay giá giao dịch thực tế.

## Hai câu hỏi dẫn dắt đồ án

1. **RQ1 · Loại người bán** — Khi so sánh cùng dòng xe và năm sản xuất, giá rao tại cửa hàng có cao hơn giá rao của cá nhân không?
2. **RQ2 · Giá trị dự báo của thông tin bổ sung** — Khi đã biết dòng và tuổi xe, thêm số km, sau đó thêm các thuộc tính khác, giúp giảm sai số dự đoán bao nhiêu triệu đồng mỗi tin?

**Đã chạy:** [01 xử lý dữ liệu](notebooks/01_Xu_ly_du_lieu.ipynb), [02 EDA](notebooks/02_EDA.ipynb) và [03 dự đoán giá](notebooks/03_Du_doan_gia.ipynb). Một cấu hình Random Forest đã hoàn tất đánh giá trên Kaggle CPU. [Kết quả train và test](docs/KET_QUA_TRAIN_TEST.md) ghi chỉ số từng phần, kết quả gộp và thử nghiệm bỏ cột. Các tệp `03_*` của thử nghiệm cũ được giữ để đối chiếu.

## Đề xuất tổ chức lại thành 8 notebook

Giữ tên 01 và 02 để các liên kết hiện có tiếp tục dùng được. Các tên từ 03 đến 08 trong bảng dưới là **kế hoạch tách notebook**. Bản đang chạy dùng `03_Du_doan_gia.ipynb` cho dự báo. Mỗi notebook có một câu hỏi chính, đầu vào xác định và kết quả có thể kiểm tra riêng.

| Notebook | Câu hỏi và công việc chính | Đầu ra cần kiểm tra |
|---|---|---|
| `01_Xu_ly_du_lieu.ipynb` | Mẫu nào đủ điều kiện phân tích? Kiểm tra nguồn, lọc xe cũ, xử lý trùng, khôi phục km thiếu, chuẩn hóa đơn vị và gắn cờ nghi vấn. | Dữ liệu 649 tin × 25 cột, bảng luồng mẫu và nhật ký giải thích từng quyết định. |
| `02_EDA.ipynb` | Mẫu gồm những dòng xe nào? Giá phân bố ra sao theo dòng, tuổi, km, khu vực và người bán? Chỉ ra nhóm ít tin và các yếu tố có thể làm sai lệch so sánh. | Bảng mô tả, hình phân phối và tương quan có cỡ mẫu, danh sách câu hỏi cần phân tích sâu. |
| `03_So_sanh_nguoi_ban.ipynb` | **RQ1.** Tách ảnh hưởng của việc chọn mẫu khỏi ảnh hưởng của cơ cấu dòng × năm. So sánh giá thô, giá chuẩn hóa và kiểm tra độ nhạy. | Bảng độ phủ, ba mức chênh trung bình, khoảng bootstrap và kết luận giới hạn trong các nhóm so sánh được. |
| `04_Phan_tich_quang_duong.ipynb` | **RQ2, phần khám phá.** Xe đi nhiều có giá thấp hơn ngay cả khi cùng dòng và năm? Xem nhóm thiếu km, tuổi xe và mức độ nhất quán giữa các nhóm. | Đồ thị giá theo km và tuổi, bảng tương quan trong nhóm, giả thuyết về lợi ích của km cần kiểm chứng ở 06. |
| `05_Thiet_ke_danh_gia.ipynb` | So sánh mô hình thế nào cho công bằng? Xác định mục tiêu, biến được phép dùng, các bộ đặc trưng và kiểm tra cách chia mẫu đã lưu. | Danh sách biến theo thí nghiệm, bảng gán từng tin vào phần đánh giá và kiểm tra nhóm không bị tách giữa huấn luyện và đánh giá. |
| `06_Du_doan_gia.ipynb` | **RQ2, phần dự báo.** So sánh mốc trung vị, hồi quy tuyến tính và Random Forest. Giữ cùng thuật toán và cùng các phần đánh giá khi đo lợi ích của từng bộ biến. | Dự đoán ngoài tập huấn luyện cho từng tin của **từng mô hình**, MAE, RMSE, R² và mức giảm MAE theo bộ biến. |
| `07_Phan_tich_sai_so.ipynb` | Mô hình thường ước lượng quá cao hoặc quá thấp ở đâu? Xem sai số theo dòng xe, tuổi, khoảng giá, tình trạng thiếu km và các tin sai số lớn. | Bảng sai số kèm số tin từng nhóm, đồ thị phần dư, các trường hợp cần đối chiếu và giới hạn sử dụng. |
| `08_Dashboard_va_demo.ipynb` | Người xem có thể tra cứu giá rao và đánh giá độ tin cậy của dự đoán ra sao? Cho lọc theo dòng, tuổi và người bán, minh họa một tin đã được đánh giá ở 06. | Dashboard hiển thị số tin, trung vị, khoảng tứ phân vị và sai số nhóm. Demo đối chiếu giá rao với dự đoán, ghi rõ khi nhóm có ít tin. |

Cách chia này bám theo Bài 01 về quy trình phân tích, Bài 02 về xử lý dữ liệu, Bài 04 về EDA, Bài 05 về dự báo và Bài 03 về dashboard. Chuẩn hóa cơ cấu, bootstrap và phân tích sai số theo nhóm là các phần mở rộng phục vụ hai câu hỏi trên.

## Thứ tự triển khai

1. **Tách 03 và 04 trước.** Dùng 02 hiện tại làm mốc đối chiếu. Chuyển phần so sánh người bán ở mục 6–8 sang 03 và phân tích km trong nhóm ở mục 7.2 cùng các hình liên quan sang 04. Giữ nội dung cũ đến khi hai notebook mới tái lập được các mốc bên dưới. Sau đó thu gọn 02 và bỏ phụ thuộc vào kết quả dự báo cũ ở mục 9.
2. **Làm 05 → 06 → 07.** Dùng cùng dữ liệu đã xử lý từ 01 cho cả nhánh dự báo. Các tập con ở 03 và 04 chỉ phục vụ từng câu hỏi phân tích. Giữ cả tin thiếu km trong đánh giá dự báo. Đối chiếu chỉ số ở 06 bằng cách tính lại từ từng dự đoán trước khi phân tích sai số ở 07.
3. **Ghép kết quả vào 08.** Đọc các bảng đã kiểm tra từ 02–04 và 06–07, ghi rõ mẫu số sau mỗi bộ lọc. Giữ riêng kết quả toàn mẫu và kết quả của nhóm đang xem. Hoàn thiện code, chạy lại toàn bộ quy trình rồi mới viết báo cáo và slide theo [mẫu DS111](report/Template_DS111.docx).

### Các mốc cần tái lập khi tách notebook

| Phạm vi | Bằng chứng từ lần chạy 01–02 | Ý nghĩa |
|---|---|---|
| Xử lý dữ liệu | [717 dòng → 657 tin xe cũ → 649 tin](outputs/tables/review_20261217_jyndcuon/01_luong_mau.csv) sau khi loại 60 dòng xe mới và 8 dòng trùng hoàn toàn trên 18 cột. | Giá rao trung vị là 470 triệu đồng. Giữ 17 tin có cờ rà soát trong mẫu chính. |
| RQ1 | [Chênh trung bình cửa hàng trừ cá nhân](outputs/tables/review_20261217_jyndcuon/02_ba_chenh_lech_trung_binh.csv) là +61,13 triệu trên 649 tin, +11,72 triệu trên 398 tin đủ điều kiện và −3,65 triệu sau chuẩn hóa trên cùng 398 tin. | Có 26 nhóm dòng × năm với ít nhất 3 tin mỗi bên. Khoảng bootstrap 95% từ −12,90 đến +4,97 triệu đồng chứa 0. Chưa đủ bằng chứng kết luận bên nào rao cao hơn khi cùng cơ cấu. |
| RQ2, phần khám phá | Có 614 tin quan sát được km. Trong [34 nhóm đủ điều kiện](outputs/tables/review_20261217_jyndcuon/02_tuong_quan_km_trong_dong_nam.csv) gồm 474 tin, 26 nhóm có tương quan Spearman âm và 8 nhóm có tương quan dương. | Mối liên hệ thay đổi theo nhóm. Cần đo mức giảm sai số trên cùng các tin đánh giá để trả lời RQ2. |

**Ví dụ cần giải thích khi bảo vệ RQ1** — Từ +61,13 xuống +11,72 triệu đồng, tập tin dùng để so sánh đã thay đổi. Từ +11,72 xuống −3,65 triệu đồng, 398 tin được giữ nguyên và hai bên cùng dùng trọng số theo quy mô từng nhóm dòng × năm. Kết quả mô tả mối liên hệ trong mẫu và chưa xác định tác động nhân quả của loại người bán.

### Thiết kế đề xuất cho RQ2

- **Giữ cùng điều kiện đánh giá.** Đối chiếu [bộ chia 5 phần đã lưu](outputs/tables/03_phan_chia.csv) với `dong_csv`, nhóm đầu vào và dữ liệu hiện tại trước khi dùng lại. Mỗi tin có đúng một dự đoán từ lượt mà tin đó nằm ngoài tập huấn luyện. Việc nhóm các đầu vào giống nhau vẫn có thể bỏ sót tin đăng lại.
- **Đo từng phần đóng góp.** Giữ ký hiệu thí nghiệm cũ để dễ đối chiếu. M4 dùng dòng và tuổi xe. M5 thêm km và cờ thiếu km. M6 thêm phiên bản, nhiên liệu, khu vực và loại người bán. Với cùng Random Forest, tính `MAE(M4) − MAE(M5)` cho cụm km và `MAE(M5) − MAE(M6)` cho bốn thuộc tính còn lại. Giá trị dương cho biết sai số tuyệt đối trung bình giảm, tính bằng triệu đồng mỗi tin.
- **Ngăn rò rỉ dữ liệu.** Dự đoán `price` theo triệu đồng. Loại giá gốc, log giá, cờ dựa trên giá, mã dòng và `km_trong_tep` khỏi đầu vào. Chỉ học cách điền thiếu, mã hóa và chuẩn hóa trên phần huấn luyện của từng lượt.
- **Giới hạn kết luận.** Toàn mẫu đã được khám phá trong EDA. Đánh giá chéo cùng nguồn chưa chứng minh mô hình dự đoán tốt ở thời điểm khác. Nếu tinh chỉnh mô hình, cần tách bước chọn cấu hình khỏi bước đánh giá cuối.

## Chạy quy trình hiện tại

Mở PowerShell tại thư mục chứa README. Nếu đã có môi trường `.venv` phù hợp, bỏ qua bước tạo môi trường.

```powershell
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m jupyterlab
```

Trên macOS hoặc Linux, tạo môi trường bằng `python3.12 -m venv .venv` và dùng `.venv/bin/python`. Trong JupyterLab, chọn kernel của dự án rồi dùng **Restart Kernel and Run All Cells** cho 01, 03 rồi 02. Chạy 03 trước 02 để phần EDA có thể đối chiếu dự đoán đã lưu.

- **01** đọc [dữ liệu đầu vào](data/raw/data_clean.csv) đã qua tiền xử lý trước khi bàn giao. Notebook đối chiếu với bản xử lý có sẵn và ghi bản kiểm tra `01_Honda_xe_cu.csv` vào thư mục bảng của lần chạy.
- **02** đọc [dữ liệu xử lý dùng chung](data/processed/Honda_xe_cu.csv), dùng thêm đầu vào ban đầu để kiểm tra dòng trùng và độ nhạy. Nếu chỉ có các bảng dự báo cũ, xem [trạng thái kiểm chứng](outputs/tables/review_20261217_jyndcuon/02_kiem_chung_ket_qua_03.csv) trước khi diễn giải.
- **03** đọc dữ liệu xử lý dùng chung và `outputs/tables/03_phan_chia.csv`. Notebook học cách điền km và mã hóa riêng theo phần huấn luyện, rồi ghi chỉ số train/test và các dự đoán OOF vào `outputs/model/random_forest/local`. Trên Kaggle CPU, gắn hai CSV vào cùng một dataset riêng tư. Notebook đọc chúng trong `/kaggle/input` và ghi kết quả vào `/kaggle/working/ds111_random_forest`.
- **Nơi lưu kết quả** được đặt bằng `RUN_NAME` trong Configuration của cả hai notebook. Xem [bảng CSV](outputs/tables/review_20261217_jyndcuon/) và [hình PNG](outputs/figures/review_20261217_jyndcuon/) của lần chạy đã lưu. Để giữ kết quả cũ, chọn cùng một tên thư mục mới ở cả hai notebook trước khi chạy lại.

## Quy ước khi chuyển sang cấu trúc mới

- Theo [AGENTS.md](AGENTS.md), mỗi notebook cần chạy được trên kernel mới từ tệp đầu vào đã nêu. Kết thúc bằng phần tổng kết việc đã làm, lý do, bằng chứng, giới hạn và đầu ra cho bước sau.
- Dùng [từ điển 25 cột](docs/TU_DIEN.md) để đối chiếu đơn vị và ý nghĩa biến. Mốc tính tuổi 2026 chưa xác nhận năm thu thập. Nguồn tin, thời điểm thu thập và ý nghĩa một số cờ vẫn cần xác minh.
- Lưu kết quả mới trong thư mục riêng theo lần chạy để tránh nhầm `03_*` của phân tích người bán với `03_*` của dự báo cũ. [Tóm tắt dự án](docs/TOM_TAT.md) ghi quy trình hiện tại và các thử nghiệm lịch sử.
- Sau khi chạy 03, dùng `python scripts/check_project.py` để đối chiếu dữ liệu, bộ chia, trung vị km và các chỉ số tính lại từ dự đoán OOF. Các tệp dự đoán theo từng tin được tạo khi chạy notebook.
