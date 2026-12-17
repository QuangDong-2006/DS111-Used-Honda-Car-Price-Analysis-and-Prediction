# DS111 · Bàn giao dự án Honda

## Hai câu hỏi nghiên cứu

1. Khi so cùng dòng xe và năm sản xuất, giá rao ở cửa hàng có cao hơn giá rao của cá nhân không?
2. Khi đã biết dòng và tuổi xe, số km và các thuộc tính khác giúp giảm sai số dự đoán giá bao nhiêu?

**Đơn vị quan sát** là một tin theo giả định làm việc. Tệp không có mã tin, ngày đăng hay giá giao dịch. Chưa thể xác nhận mỗi hàng là một xe duy nhất. Không suy diễn mức khấu hao của từng xe từ các tin khác nhau.

## 01 · Xử lý đã hoàn thiện với bằng chứng và nhật ký quyết định

Tệp gốc được cung cấp có tên `data_clean (1).csv`, đã qua tiền xử lý. Bản sao trong dự án mang tên `data/raw/data_clean.csv`; “raw” chỉ đầu vào của dự án, không có nghĩa là dữ liệu thu thập nguyên thủy. Notebook 01 kế thừa `DS111_Xu_ly_du_lieu.ipynb` và hiện được tổ chức lại thành 12 phần: kiểm tra nguồn/môi trường; cấu trúc và tính nhất quán; chọn mẫu và dòng trùng; thông tin thiếu; đơn vị; quan hệ thuộc tính; bất thường; độ nhạy; phạm vi mẫu; vai trò biến; xuất/đối chiếu; tổng kết việc đã làm và lý do. Notebook 02 và 03 tách từ bản thử nghiệm `DS111_Honda.ipynb`.

| Quyết định | Bằng chứng và tác động |
|---|---|
| Chọn xe đã sử dụng | 717 dòng, 18 cột. Loại 60 xe mới theo condition, giữ 657 tin. Xe tuổi 0 vẫn có thể là xe cũ. |
| Giữ một đại diện cho mỗi nhóm trùng 18 cột | Có 9 dòng lặp trong toàn tệp và 8 trong mẫu xe cũ. Còn 649 tin, gồm 414 cửa hàng và 235 cá nhân. Trung vị từ 472 xuống 470 triệu đồng. |
| Khôi phục thiếu km theo cờ | Dù đầu vào không có NaN, 35 tin xe cũ còn lại có km_thieu bằng 1. Lưu số cũ để đối chiếu, đặt km_driven thành NaN. Còn 614 tin phân tích quãng đường. |
| Giữ “Không rõ” riêng | 226 tin thiếu phiên bản, 236 thiếu xuất xứ, 32 thiếu màu. Điền theo nhóm phổ biến có thể làm sai tỷ trọng. |
| Chuẩn hóa đơn vị | Giá tính theo triệu đồng, km_10k tính theo 10.000 km. Tuổi xe khớp 2026 trừ năm sản xuất. |
| Gắn cờ thay vì tự loại | Quy tắc 1,5 IQR phát hiện 3 giá cao và 12 số km cao. Hai City 7 chỗ và một Civic 4 chỗ có cấu hình hiếm. Một City được gắn hai cờ, tổng cộng 17 tin cần xem lại. |

Đầu ra là **649 dòng × 25 cột**. Danh sách 14 biến trong 01 là các biến đề xuất. Mô hình thử nghiệm M6 chỉ dùng 8 biến trong số đó.

Lần hoàn thiện này bổ sung kiểm tra và diễn giải, **không đổi nội dung dữ liệu xử lý hoặc ba cờ chính**. Notebook đối chiếu trực tiếp với bản xử lý trước khi ghi đè, đọc lại CSV sau khi xuất và kiểm tra byte đầu vào không bị thay đổi. Các biến chưa rõ nghĩa, đặc biệt `co_dang_kiem`, vẫn cần xác minh; nằm trong danh sách ứng viên không đồng nghĩa đã đủ căn cứ sử dụng và diễn giải.

Các bằng chứng bổ sung:

- Đầu vào đạt các kiểm tra tự động về cấu trúc, nhãn rỗng/khoảng trắng, số hữu hạn, miền giá trị và quan hệ giữa cột. Đạt kiểm tra nội bộ chưa xác nhận tin đúng ngoài thực tế.
- Bảng dòng trùng lưu cả bản giữ và bản loại; bảng tác động ghi số tin và trung vị trước/sau trong từng dòng × năm × loại người bán.
- Thiếu km được kiểm tra theo dòng, loại người bán và nhóm tuổi. BR-V thiếu 5/25 tin (20%), so với 35/649 tin (5,39%) toàn mẫu. Nhóm thiếu km có tuổi trung vị 4 năm, nhóm có km là 6 năm; chưa xác định cơ chế thiếu dữ liệu.
- Rà soát phụ có 3 tin, được giữ lại và xuất riêng trong `01_ra_soat_bo_sung.csv`: dòng CSV 101 (City 2026, 6 km), 234 (City 2025, 20 km), 627 (dòng Khác). Đây là nghi vấn cần đối chiếu đơn vị/nhận diện, không phải lỗi đã xác nhận; không gộp định nghĩa với 17 tin có ba cờ chính.
- Ngưỡng IQR bổ sung theo từng dòng đủ 20 quan sát hợp lệ chỉ phục vụ chẩn đoán. Không thay cờ chung, không sửa số chỗ hoặc cắt ngọn giá/km.
- Năm kịch bản độ nhạy gồm mẫu chính, giữ dòng trùng, tạm tách 17 tin có cờ, tạm tách 2 tin km dưới 100 và tách cả hai nhóm. Khi tách cờ chính còn 632 tin, trung vị 475 triệu, so với 649 tin và 470 triệu ở mẫu chính. Đây chỉ là bản sao chẩn đoán; CSV cuối vẫn giữ đủ 649 tin.
- So sánh người bán được tính cả khi tập nhóm đủ điều kiện thay đổi và khi giữ cùng 25 nhóm đủ điều kiện ở cả năm kịch bản. Trên 25 nhóm chung, mẫu chính có 387 tin; chênh lệch chuẩn hóa dao động từ −4,24 đến −3,42 triệu đồng. Trọng số vẫn theo quy mô nhóm của từng kịch bản; chưa có khoảng bootstrap mới và không suy ra tác động nhân quả. Không nhầm 387 tin của phép thử này với 398 tin trong 26 nhóm chính.

Notebook 01 xuất **20 bảng CSV và 4 hình PNG** mang tiền tố 01. Các bảng chính để bảo vệ gồm `01_luong_mau.csv`, `01_anh_huong_loai_trung.csv`, `01_thieu_km_theo_nhom.csv`, `01_do_nhay_xu_ly.csv`, `01_vai_tro_bien.csv` và `01_nhat_ky_quyet_dinh.csv`. Phần tổng kết cuối notebook giải thích 12 việc đã làm, bằng chứng, quyết định, lý do, số tin trước/sau và số tin bị tác động; các số này có thể chồng lấp nên không cộng dồn.

## 02 · EDA đã hoàn thiện theo đặc tả 10 phần

Notebook có một tiêu đề cấp 1 và đúng 10 phần cấp 2: phạm vi; chất lượng; thống kê mô tả; đơn biến; mục tiêu; hai biến; đa biến/RQ1; ngoại lệ/độ nhạy; định hướng đặc trưng; tổng hợp. Dùng duy nhất `data/processed/Honda_xe_cu.csv`, không ghép bản dữ liệu khác và không ghi lại notebook 01, 03 hoặc CSV đầu vào. Raw chỉ được đọc riêng để kiểm tra luồng mẫu và độ nhạy khi giữ dòng trùng.

- Từ điển đủ 25 cột, bảng chất lượng có cả NaN, Không rõ, chuỗi rỗng và tỷ lệ theo cột; kiểm tra lại giá/log/đơn vị, tuổi theo mốc 2026, cờ thiếu và trùng trên 18 trường gốc. Chỉ mục/truy vết không được đưa vào thống kê số học. Mẫu giá vẫn là 649 tin, mẫu km 614 tin.
- CR-V, City, Civic có tổng cộng 505 tin. Tương quan Spearman tuổi–giá là −0,710 (649 tin), km–giá −0,457 và tuổi–km 0,656 (cùng 614 cặp có km). Biểu đồ giá–km chia ba ô theo dòng nhiều km quan sát nhất: CR-V 170, Civic 160, City 154, tổng 484 tin; mỗi ô phân biệt bốn nhóm tuổi 0–3, 4–7, 8–11 và từ 12 năm, dùng cùng thang trục và ghi n từng nhóm.
- Trong nhóm dòng × năm, tiêu chí mô tả là ≥8 tin có km, ≥3 mức km và ≥3 mức giá. Có 34 nhóm với 474 tin đạt chuẩn: 26 hệ số âm, 8 dương, trung vị rho −0,312. Liên hệ không đồng nhất giữa nhóm; chưa kiểm soát phiên bản, tình trạng hoặc địa bàn và không quy đổi tương quan thành giảm MAE.
- Trên toàn mẫu, trung vị cửa hàng 507 triệu, cá nhân 420 triệu; chênh trung vị +87 triệu. **Chênh trung bình** toàn mẫu là +61,13 triệu. Hai thước đo được báo riêng, không lấy hiệu giữa chúng để suy ra mức giảm.
- RQ1 chỉ dùng nhóm cùng dòng × năm có ít nhất 3 tin mỗi bên: 26 nhóm, 398 tin (242 cửa hàng, 156 cá nhân), bao phủ 61,33% mẫu. Không có nhóm đạt chuẩn cho Accord, BR-V, Jazz, Odyssey và Khác. Trên cùng 398 tin, chênh trung bình thô +11,72 triệu và chuẩn hóa −3,65 triệu. Bảng và hình trình bày cả ba chênh trung bình (+61,13; +11,72; −3,65), tách việc đổi mẫu khỏi việc dùng chung trọng số.
- Bootstrap 3.000 lần, seed 111, lấy lại trong từng ô dòng × năm × người bán, giữ n ô và trọng số, cho khoảng 95% [−12,90; +4,97] triệu. Chưa đủ bằng chứng xác định chiều chênh lệch người bán. Đây là khoảng có điều kiện theo cơ cấu đã chọn; tin đăng lại có thể làm khoảng quá hẹp, chưa suy ra tác động nhân quả.
- Tái tính ba cờ đúng notebook 01 và đối chiếu từng tin với `01_can_doi_chieu.csv`: 18 lượt cờ trên 17 tin duy nhất, một tin có hai cờ. Phân tích chính giữ các tin này. Tạm tách hợp cờ còn 632 tin/598 có km, trung vị 475 triệu; 25 nhóm/376 tin so sánh, Δ −4,24 triệu, khoảng bootstrap tính lại [−13,62; +5,20]. Cả hai khoảng chứa 0, còn hệ số tương quan và độ lớn cụ thể thay đổi. Điều kiện đủ nhóm và trọng số được tính lại, không coi thay đổi phạm vi là hiệu ứng thuần của ngoại lệ.
- RQ2 ở mức EDA ghi nhận km có tương quan âm trong 26/34 nhóm dòng và năm đủ mẫu. Notebook 03 đánh giá một pipeline Random Forest với km và cờ thiếu km. Notebook 02 đối chiếu hash, bộ chia và dự đoán để tính lại sai số. Thiết kế nhiều mô hình và chỉ số cũ được ghi ở phần kết quả lịch sử bên dưới.

Đầu ra EDA gồm **36 bảng CSV và 13 hình PNG** mang tiền tố 02, cùng notebook đã chạy đủ 16 ô mã. Giữ các đầu ra cũ `02_gia_theo_dong.csv`, `02_nhom_so_sanh.csv`, `02_gia_va_tuoi.png`, `02_nguoi_ban.png`; bổ sung bảng độ phủ, ba chênh trung bình, tương quan trong nhóm, độ nhạy có bootstrap và tổng hợp phát hiện. Phần 10 trả lời trực tiếp RQ1/RQ2, nêu cỡ mẫu, bằng chứng, giới hạn và việc chuyển sang dự báo.

## 03 · Đánh giá một cấu hình Random Forest

[Notebook dự đoán](../notebooks/03_Du_doan_gia.ipynb) rà vai trò của 25 cột, độ phủ các mức phân loại, thiếu km theo dòng và sai số theo khoảng giá. Mô hình dùng tám đặc trưng, 400 cây và tối thiểu hai tin mỗi lá. Trung vị km và nhóm hiếm được học lại trong từng phần huấn luyện. Năm phần chia đã lưu giữ các bản ghi trùng toàn bộ đầu vào trong cùng nhóm.

Kết quả, dấu vết mã hóa, dự đoán OOF và hash đầu vào nằm trong [`outputs/model/random_forest`](../outputs/model/random_forest). Notebook 02 tính lại MAE, RMSE và R² từ các dự đoán này. Lần chạy hiện tại đo hiệu quả của cả pipeline trên cùng nguồn dữ liệu. Đo riêng đóng góp của km hoặc hiệu quả trên nguồn mới sẽ cần thí nghiệm riêng.

### Kết quả lịch sử của thiết kế nhiều mô hình

Bảy mô hình dùng chung 5 phần GroupKFold theo tổ hợp 8 đầu vào. Mỗi dự đoán được tạo ở lượt mà tin đó nằm ngoài tập huấn luyện. Việc gộp đặc trưng trùng nhau chưa loại trừ hoàn toàn các tin đăng lại. Lần chạy hiện tại lưu bộ chia theo từng dòng trong `03_phan_chia.csv` và phiên bản thư viện trong `03_moi_truong.csv` để đối chiếu tái lập.

| Random Forest | MAE (triệu đồng) |
|---|---:|
| M4 · Dòng và tuổi | 35,821 |
| M5 · Thêm km và cờ thiếu | 34,201 |
| M6 · Thêm phiên bản, nhiên liệu, khu vực và loại người bán | 31,338 |

Thêm km và cờ thiếu giảm MAE khoảng 1,62 triệu đồng. M6 giảm khoảng 4,48 triệu so với M4; RMSE là 45,690 triệu và R² khoảng 0,950. Cần đánh giá thêm độ ổn định khi chọn mô hình. Chưa có kiểm thử độc lập theo thời gian.

**Chênh lệch khi tái lập:** bản kết quả lưu trước có MAE M4/M5/M6 lần lượt 36,012/34,998/31,903 triệu. Chạy lại trong Python 3.12.14 với năm thư viện tính toán đúng bản ghim ở `requirements.txt` cho các số ở bảng trên, trong khi dữ liệu 649 × 25, đầu vào, cấu hình ước lượng và seed 111 không đổi. Đây không phải bằng chứng mô hình được cải tiến nhờ xử lý dữ liệu. Bản cũ không lưu bộ chia cụ thể hoặc môi trường đầy đủ nên chưa xác nhận được nguyên nhân chính xác. Đối chứng hai môi trường Windows hiện có (pandas 2.2.3 và 3.0.2, cùng NumPy 2.3.5) cho cùng mã nhóm và phần kiểm tra, nên chưa có bằng chứng quy chênh lệch cho riêng phiên bản pandas. Giữ kết quả chạy thực tế, cập nhật nhận xét và lưu bộ chia/môi trường cho các lần sau; không sửa số để khớp bản cũ.

## Kiểm tra lần hoàn thiện notebook 01

- Notebook 01 và 03 đã được kiểm tra trong kernel mới khi hoàn thiện 01 (15 và 4 ô mã). Lần hoàn thiện EDA hiện tại chạy lại riêng 02 đủ 16 ô mã, giữ nguyên byte 01 và 03 theo đặc tả. Python 3.12.14; NumPy 2.3.5, pandas 2.2.3, SciPy 1.17.0, Matplotlib 3.10.8, scikit-learn 1.8.0; EDA bổ sung Seaborn 0.13.2 vào requirements. Các ô mã đều chạy đủ theo thứ tự, không có lỗi hoặc cảnh báo được lưu trong đầu ra notebook.
- `scripts/check_project.py` đạt kiểm tra mẫu, đơn vị, thiếu km, cờ, nhật ký, năm kịch bản, phạm vi so sánh và dự báo. Kiểm tra bộ chia đã lưu còn đối chiếu với MAE của baseline trung vị. `pip check` không phát hiện yêu cầu thư viện bị hỏng.
- Script kiểm tra hash đã sửa để chỉ chuẩn hóa CRLF/LF trong bộ nhớ trước khi so nội dung. Lỗi cũ trên Windows là khác byte xuống dòng; tệp `data/raw/data_clean.csv` được giữ nguyên byte. Mẫu Word và AGENTS.md cũng giữ nguyên.
- Đã đối chiếu dữ liệu xử lý với bản trước: giữ nguyên cả 25 cột, thứ tự 649 tin, NaN và ba cờ. Lần hoàn thiện EDA mở rộng mã 02 nhưng giữ các số RQ1 chính và các đầu ra cũ cần thiết; đã xem đủ 13 hình. Notebook 03 và bốn bảng kết quả/môi trường/bộ chia của nó được giữ nguyên trong lần sửa EDA này.
- Chưa kiểm chứng được nguồn tin, thời điểm thu thập, ý nghĩa các cờ hoặc các nghi vấn cấu hình với tin gốc; chưa tái lập được các chỉ số 03 cũ do thiếu log lần chạy đó. Các hạn chế này vẫn để mở, không coi kiểm tra tự động là xác nhận dữ liệu đúng ngoài thực tế.

## Việc còn mở theo thứ tự đề xuất

- [ ] Xác nhận nguồn, thời điểm lấy dữ liệu, cách nhận diện Honda, định nghĩa giá và các cờ km_thieu, co_dang_kiem. Mốc tuổi 2026 không chứng minh năm thu thập.
- [x] Hoàn thiện 01 với kiểm tra chất lượng, ảnh hưởng dòng trùng, thiếu km theo nhóm, độ nhạy và tổng kết quyết định. Giữ nguyên dữ liệu đầu vào và nội dung 649 × 25 sau xử lý.
- [x] Hoàn thiện 02 đúng 10 phần: biểu đồ giá theo km xét dòng/tuổi; RQ1 có độ phủ và ba chênh trung bình; bootstrap/độ nhạy tái tính; kết luận phân biệt EDA với dự báo ngoài mẫu. Các tin gắn cờ chưa được coi là lỗi đã xác nhận.
- [ ] Rà lại hai tin Accord tại dòng CSV 306 và 637. Lần chạy hiện tại có sai số lần lượt khoảng 334,6 và 350,9 triệu; bản lưu trước là 402,3 và 371,5 triệu. Nếu tiếp tục tinh chỉnh, dùng kiểm định chéo lồng nhau hoặc tập đánh giá độc lập mới.
- [ ] Viết báo cáo theo mẫu, lập slide, chuẩn bị demo và khai báo nguồn cùng phần AI hỗ trợ. Đề cương 8 trang là gợi ý.
