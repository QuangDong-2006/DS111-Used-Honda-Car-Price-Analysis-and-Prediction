# DS111 · Giá rao ô tô Honda đã qua sử dụng

**Bắt đầu ở đây** · Mở toàn bộ thư mục `DS111_Honda` trong Codex. Đọc [tóm tắt dự án](docs/TOM_TAT.md), rồi mở [02_EDA.ipynb](notebooks/02_EDA.ipynb). Dữ liệu đã xử lý và kết quả lần chạy gần nhất có sẵn.

> **Gợi ý yêu cầu đầu tiên cho Codex**  
> Đọc AGENTS.md và docs/TOM_TAT.md. Tiếp tục notebook 02_EDA.ipynb. Vẽ mối liên hệ giữa giá và số km trên 614 tin có km, tách theo ba dòng xe phổ biến nhất và xem xét tuổi xe. Ghi số tin thực tế của từng nhóm, nhận xét bằng tiếng Việt và lưu hình vào outputs/figures. Chạy lại notebook và kiểm tra kết quả. Giữ nguyên dữ liệu đầu vào và bước 01.

## Bản đồ dự án

| Vị trí | Dùng để làm gì |
|---|---|
| [AGENTS.md](AGENTS.md) | Ngữ cảnh và quy ước làm việc với Codex |
| [docs/](docs/) | Tóm tắt, [từ điển 25 cột](docs/TU_DIEN.md) và [đề cương báo cáo](docs/DE_CUONG.md) |
| [data/raw/](data/raw/) | Bản đầu vào đã đổi tên, giữ nguyên nội dung |
| [data/processed/](data/processed/) | CSV của 649 tin dùng chung cho EDA và dự đoán |
| [notebooks/](notebooks/) | Chạy 01 để tạo dữ liệu. Sau đó có thể chạy độc lập 02 và 03 |
| [outputs/figures/](outputs/figures/) và [outputs/tables/](outputs/tables/) | Hình PNG và bảng CSV. Tiền tố 01, 02, 03 cho biết notebook tạo tệp |
| [scripts/](scripts/) | Kiểm tra dữ liệu và đối chiếu kết quả |
| [references/lectures/](references/lectures/) | Sáu bài giảng PDF từ bộ tài liệu đã cung cấp |
| [report/](report/) và [slides/](slides/) | Mẫu Word của môn học và nơi lưu báo cáo, slide sau này |

## Chạy trên Windows với PowerShell

Mở terminal tại thư mục có README.md. Ví dụ dưới đây dùng Python 3.12 và gọi trực tiếp Python trong môi trường ảo.

```powershell
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe scripts/check_project.py
.\.venv\Scripts\python.exe -m jupyterlab
```

Trên macOS hoặc Linux, tạo môi trường bằng `python3.12 -m venv .venv` và thay đường dẫn Python trong ba lệnh còn lại bằng `.venv/bin/python`.

Trong JupyterLab, chọn kernel Python của môi trường vừa tạo và **Restart Kernel and Run All Cells** cho từng notebook. Nếu chạy lại từ đầu, làm theo thứ tự sau.

1. [01_Xu_ly_du_lieu.ipynb](notebooks/01_Xu_ly_du_lieu.ipynb) kiểm tra nguồn, cấu trúc, thiếu dữ liệu, dòng trùng, bất thường và độ nhạy; đọc 717 dòng và tạo lại `data/processed/Honda_xe_cu.csv` gồm 649 tin. Cuối notebook có tổng kết việc đã làm, bằng chứng và lý do; nhật ký được lưu ở `outputs/tables/01_nhat_ky_quyet_dinh.csv`.
2. [02_EDA.ipynb](notebooks/02_EDA.ipynb) có đúng 10 phần: chất lượng, mô tả, giá theo tuổi/km/dòng, so sánh người bán cùng dòng × năm với bootstrap, độ nhạy và định hướng dự báo. Mẫu mô tả 649 tin, có km 614 tin, so sánh người bán 398 tin thuộc 26 nhóm được tính riêng. Chỉ đọc kết quả 03 để đối chiếu, không huấn luyện mô hình trong EDA. Đọc thêm CSV đầu vào riêng khi kiểm tra ảnh hưởng dòng trùng.
3. [03_Du_doan_gia.ipynb](notebooks/03_Du_doan_gia.ipynb) đánh giá bảy mô hình thử nghiệm và minh họa một tin City 2021.
4. Lưu notebook rồi chạy lại `scripts/check_project.py` bằng Python trong môi trường trên. Script dùng các mốc của phiên bản dữ liệu hiện tại.

Mỗi lần chạy sẽ ghi lại các tệp kết quả cùng tên. Hãy sửa mã nguồn trong notebook nếu muốn thay đổi kết quả. Gói ZIP dùng để chuyển dự án sang máy cá nhân. Khi nộp bài, xem hướng dẫn nộp riêng từng tệp trong mẫu Word.

Kiểm tra hash đầu vào trong notebook 01 và script cho phép khác biệt xuống dòng CRLF/LF khi chuyển hệ điều hành, nhưng vẫn đối chiếu toàn bộ nội dung còn lại. Không ghi chuẩn hóa xuống dòng vào `data/raw`.
