# Phân tích và dự đoán giá rao ô tô Honda đã qua sử dụng

Nhóm phân tích 649 tin rao Honda cũ để tìm hiểu các yếu tố liên quan đến giá và đo sai số khi dự đoán giá rao của một tin khác. Đơn vị quan sát là tin đăng. Dữ liệu không cho biết giá giao dịch hoặc số xe duy nhất.

[Dashboard](dashboard/) · [Kết quả và phương pháp](docs/KET_QUA_TRAIN_TEST.md) · [Phân tích khám phá](notebooks/02_EDA.ipynb)

## Kết quả chính

| Phương pháp | MAE tính trên các phần được giữ lại |
|---|---:|
| Trung vị giá rao của từng phần huấn luyện | 166,99 triệu đồng |
| Random Forest với 8 đầu vào | 31,40 triệu đồng |

Cả hai phương pháp dùng chung 5 phần chia theo nhóm. Các tin giống nhau trên cả 8 đầu vào luôn nằm cùng một phần. Mỗi tin có đúng một dự đoán ngoài tập huấn luyện. Mô hình có sai số lớn hơn ở nhóm 45 tin từ 800 triệu đồng, với MAE 63,16 triệu đồng. Cần thêm dữ liệu có mốc thời gian để kiểm tra độ ổn định khi thị trường thay đổi.

## Đóng góp của Nguyễn Quang Đông

- [Xử lý dữ liệu và phân tích khám phá](https://github.com/QuangDong-2006/DS111-Used-Honda-Car-Price-Analysis-and-Prediction/commit/70ab5d6).
- [Xây dựng dashboard và kiểm tra sự nhất quán giữa dữ liệu và dự đoán](https://github.com/QuangDong-2006/DS111-Used-Honda-Car-Price-Analysis-and-Prediction/commit/2dc6587).

Kết quả dự báo là sản phẩm của nhóm. Xem thêm [phần kiểm chứng Random Forest](https://github.com/QuangDong-2006/DS111-Used-Honda-Car-Price-Analysis-and-Prediction/commit/442bbce).

## Chạy dashboard

Từ thư mục gốc dự án, sau khi cài các phụ thuộc và chuẩn bị dữ liệu theo hướng dẫn bên dưới, chạy lệnh sau.

```bash
python -m streamlit run dashboard/app.py
```
