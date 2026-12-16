# Hướng dẫn làm việc trong DS111_Honda

- Đọc README.md và docs/TOM_TAT.md trước khi sửa. Tra docs/TU_DIEN.md khi chọn biến. Trả lời và viết nhận xét trong notebook bằng tiếng Việt.
- Mục tiêu là phân tích giá rao xe Honda cũ, so sánh người bán trong nhóm cùng dòng và năm, rồi đánh giá giá trị dự báo của các đặc trưng bổ sung. Mỗi dòng tạm coi là một tin.
- Bước 01 đã chạy và kiểm tra. Ưu tiên hoàn thiện EDA ở 02 khi người dùng yêu cầu làm tiếp. Bước 03 là thử nghiệm. Chỉ thay đổi các phần liên quan đến yêu cầu hiện tại.
- Giữ nguyên data/raw và tài liệu gốc. Dùng pathlib và đường dẫn từ thư mục dự án. Ghi hình vào outputs/figures, bảng vào outputs/tables, dùng tiền tố số notebook. Không sửa tay kết quả để khớp nhận xét.
- Khi thay đổi cách xử lý, nêu vấn đề, bằng chứng, quyết định, lý do và tác động đến số tin. Cập nhật tài liệu, chạy lại các bước phụ thuộc và giải thích chênh lệch. Không tự đoán nguồn tin, thời điểm thu thập hoặc ý nghĩa mã thiếu.
- Phân biệt 649 tin xe cũ, 614 tin có số km và 398 tin thuộc 26 nhóm so sánh. Không coi 398 là mẫu cho mọi phân tích. Ghi đơn vị, cỡ mẫu thực tế và giới hạn cho mỗi hình.
- Dự báo price theo triệu đồng. Tránh đưa giá gốc, biến dẫn xuất từ giá, mã dòng và km_trong_tep vào X. Fit phép điền thiếu, mã hóa và chuẩn hóa trong từng phần huấn luyện. Dùng seed 111 khi phù hợp để so sánh với lần chạy trước.
- Kiểm tra notebook từ đầu trong phiên Python mới, chạy scripts/check_project.py và báo rõ phần chưa kiểm tra. Ghi kết quả đáng kể và việc còn mở vào docs/TOM_TAT.md.
