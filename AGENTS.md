# AGENTS.md — Quy chuẩn viết Jupyter Notebook cho DS111

Áp dụng cho Codex khi tạo hoặc chỉnh sửa notebook Python (`.ipynb`) trong đồ án **DS111 – Phân tích dữ liệu, UIT** về xe Honda đã qua sử dụng.

Tài liệu này quy định cách viết, trình bày và kiểm tra notebook. Người dùng quyết định câu hỏi phân tích, phương pháp, tham số và thứ tự công việc trong từng tác vụ. Các ví dụ dưới đây chỉ minh họa cách trình bày, không xác nhận cấu trúc dữ liệu hay bổ sung nhiệm vụ.

**Khi tạo hoặc sửa notebook, Codex mặc định tự chạy toàn bộ notebook trên máy cá nhân, kiểm tra kết quả, sửa lỗi và chạy lại. Không cần xin xác nhận cho từng bước trong phạm vi tác vụ, trừ khi người dùng có chỉ dẫn khác.**

## 1. Phạm vi công việc

- Đọc yêu cầu hiện tại, cấu trúc repository, tài liệu mô tả dữ liệu và các file liên quan trước khi sửa. Nếu có đề bài hoặc tiêu chí chấm điểm, đối chiếu các yêu cầu liên quan đến tác vụ.
- Chỉ chỉnh sửa các file thuộc phạm vi tác vụ. Được tạo file tạm và các đầu ra cần thiết để chạy và kiểm tra notebook. Giữ nguyên quy ước đặt tên, thứ tự notebook và những phần nằm ngoài phạm vi chỉnh sửa.
- Không tự chuyển từ khám phá dữ liệu (EDA) sang làm sạch, tạo đặc trưng, kiểm định hay xây dựng mô hình. Ví dụ, nếu được yêu cầu tìm ngoại lệ, chỉ đánh dấu và mô tả chúng trong phạm vi phân tích.
- Không tự thay đổi phương pháp, ngưỡng lọc, tham số, cách chia tập hoặc thước đo. Không ghi đè dữ liệu gốc, nhãn, tập đã chia, mô hình hay file kết quả riêng đã có khi chưa được phép. Được cập nhật trực tiếp đầu ra của các cell trong notebook được giao.
- Khi thiếu thông tin có thể làm thay đổi kết quả, kiểm tra tài liệu và code hiện có trước. Nếu vẫn chưa xác định được, nêu rõ thông tin cần xác nhận và tiếp tục những phần độc lập.
- Không tự commit, push, xuất bản notebook hoặc thay đổi quyền truy cập.

## 2. Môi trường Python và đường dẫn trên máy cá nhân

- Viết notebook để chạy trực tiếp trên máy cá nhân bằng Jupyter Notebook, JupyterLab hoặc VS Code với kernel Python của dự án. Ưu tiên môi trường ảo và cấu hình thư viện hiện có của repository.
- Trong cell **Configuration**, dùng `pathlib.Path` để khai báo `PROJECT_ROOT` và tạo đường dẫn đến dữ liệu, kết quả theo cấu trúc thư mục thực tế. Tập trung tên cột cần cấu hình, đơn vị và tham số quan trọng tại đây.
- Kiểm tra thư mục làm việc của kernel bằng `Path.cwd()`. Thư mục này có thể khác thư mục chứa notebook. Xác định thư mục gốc dựa trên file hoặc thư mục đặc trưng đã xác nhận trong dự án. Nếu chưa xác định được, kiểm tra cấu trúc repository và cấu hình chạy trước khi yêu cầu người dùng xác nhận.
- Dùng đường dẫn tương đối tính từ `PROJECT_ROOT`. Không ghi cố định tên ổ đĩa, tên tài khoản hoặc đường dẫn tuyệt đối riêng của một máy. Không dùng `__file__` trong notebook.
- Kiểm tra sự tồn tại, định dạng và cấu trúc của từng đầu vào, kể cả file do notebook khác tạo. Không đoán tên file hay tên cột. Nếu thiếu file, kiểm tra các bước tạo đầu vào trong dự án và chạy bước cần thiết nếu thuộc phạm vi tác vụ. Nếu vẫn thiếu hoặc chưa xác định được file phù hợp, nêu rõ vướng mắc.
- Lưu các file đầu ra của tác vụ theo cấu trúc thư mục hiện có. Nếu cần bảo toàn file kết quả cũ, dùng tên hoặc thư mục riêng cho lần chạy mới. Tách biệt dữ liệu gốc và kết quả xử lý. Không tự di chuyển dữ liệu hoặc thay đổi cấu trúc thư mục.
- Được tự tạo môi trường ảo nếu cần, cài các gói còn thiếu theo cấu hình dự án và chọn đúng kernel để chạy notebook. Giới hạn việc cài đặt trong môi trường của dự án, tránh thay đổi Python hệ thống hoặc nâng cấp các gói không liên quan.
- Ghi rõ phiên bản Python, thư viện, nguồn dữ liệu và cấu hình có thể ảnh hưởng đến kết quả khi cần tái lập phân tích. Không ghi token, API key hoặc thông tin đăng nhập vào notebook.

## 3. Cấu trúc notebook

- Mở đầu bằng tên nhiệm vụ, câu hỏi cần trả lời, phạm vi, dữ liệu đầu vào và đầu ra dự kiến. Nêu rõ đơn vị quan sát nếu đã xác định được.
- Dùng Markdown tiếng Việt có dấu. Có thể giữ thuật ngữ chuyên ngành, tên thư viện, biến và hàm bằng tiếng Anh.
- Sắp xếp các cell theo thứ tự phụ thuộc để người dùng có thể chạy từ đầu đến cuối trên kernel mới. Mỗi code cell đảm nhận một nhiệm vụ rõ ràng.
- Đặt **một Markdown cell ngay trước mỗi code cell xử lý**. Với cell import hoặc cấu hình, một câu giải thích ngắn là đủ.
- Chọn các phần phù hợp với nhiệm vụ. Khung dưới đây có thể rút gọn hoặc điều chỉnh theo notebook hiện có.

  1. Mục tiêu, câu hỏi và phạm vi.
  2. Thư viện và cấu hình.
  3. Nguồn dữ liệu, đơn vị quan sát và kiểm tra đầu vào.
  4. Các bước xử lý hoặc phân tích được giao.
  5. Bảng, biểu đồ và kiểm tra kết quả.
  6. Nhận xét, giới hạn và kết luận theo câu hỏi ban đầu.

## 4. Giải thích trước code cell

Với mỗi bước quan trọng, viết đủ thông tin để người đọc hiểu và có thể giải thích quyết định khi báo cáo. Chọn nội dung phù hợp từ bảng sau.

| Nội dung | Câu hỏi cần trả lời |
| --- | --- |
| Mục đích | Bước này giúp trả lời câu hỏi nào hoặc kiểm tra vấn đề gì? |
| Căn cứ | Đặc điểm dữ liệu, kết quả trước đó hoặc yêu cầu nào dẫn đến lựa chọn này? |
| Cách tính | Phép biến đổi hoặc thống kê hoạt động thế nào? Nếu có công thức, các ký hiệu và đơn vị có ý nghĩa gì? |
| Đầu vào | Dùng bảng, cột, nhóm quan sát và điều kiện lọc nào? |
| Tham số | Ngưỡng, mốc thời gian hoặc cách phân nhóm có tác động gì? Giá trị nào do người dùng chỉ định, giá trị nào là mặc định của thư viện? |
| Đầu ra | Cell tạo biến, bảng, biểu đồ hay file nào? Đọc và kiểm tra kết quả ra sao? |

Không lặp máy móc các nhãn trên. Viết sát với code ngay bên dưới. Tách lý do chọn cách làm khỏi nhận xét chỉ có thể đưa ra sau khi chạy.

**Ví dụ khi được yêu cầu so sánh giá rao theo dòng xe**

> Ta tính trung vị giá rao của từng dòng xe để mô tả mức giá điển hình mà ít chịu ảnh hưởng của một số tin có giá rất cao. Bảng hiển thị thêm số tin có giá hợp lệ và số tin thiếu giá trong mỗi nhóm. Khi đọc bảng, cần xem quy mô từng nhóm trước khi diễn giải chênh lệch.

## 5. Quy chuẩn code Python

- Ưu tiên code trực tiếp, dễ đọc và dễ giải thích. Tuân thủ PEP 8, dùng tên tiếng Anh có nghĩa, `snake_case` cho biến và hàm, `UPPER_CASE` cho hằng số.
- Khai báo biến trước khi dùng. Tránh phụ thuộc vào thứ tự chạy thủ công khác với thứ tự hiển thị hoặc biến còn sót lại từ phiên cũ.
- Viết chú thích tiếng Việt cho công thức, điều kiện lọc, phép nối bảng và quy đổi đơn vị khó hiểu. Giải thích lý do cho các quyết định có thể ảnh hưởng đến kết quả.
- Đặt tên cho các ngưỡng và hệ số quy đổi quan trọng. Không rải cùng một giá trị ở nhiều cell hoặc tự thay đổi thông số đã thống nhất.
- Tách logic lặp lại thành hàm khi giúp code dễ đọc hơn. Hàm phức tạp hoặc tái sử dụng cần docstring nêu mục đích, tham số, kết quả trả về, giả định và ngoại lệ quan trọng. Dùng type hints khi hữu ích.
- Không tự tách module hoặc tái cấu trúc repository. Không dùng `except: pass`, tắt toàn bộ cảnh báo hay âm thầm bỏ qua bản ghi lỗi.
- Ưu tiên bảng tóm tắt hoặc vài dòng minh họa có chủ đích. Tránh in toàn bộ DataFrame, danh sách dài hoặc thông tin cá nhân từ tin đăng.

## 6. Tính đúng đắn của phân tích dữ liệu

Chỉ áp dụng các quy tắc tương ứng với thao tác được giao. Không tự thêm bước phân tích để lấp đầy mục này.

### 6.1. Hiểu dữ liệu và kiểm tra chất lượng

- Xác định mỗi dòng đại diện cho đối tượng nào. Nếu mỗi dòng là một tin đăng, dùng “số tin đăng” khi đếm dòng. Chỉ báo cáo số xe duy nhất khi có căn cứ nhận diện xe.
- Đối chiếu tên cột, kiểu dữ liệu, đơn vị, thời điểm thu thập và phạm vi mẫu với tài liệu nguồn. Phân biệt giá rao với giá giao dịch, năm sản xuất với năm đăng ký.
- Phân biệt giá trị thiếu, giá trị bằng 0, lỗi định dạng và giá trị hiếm nhưng có thể hợp lệ. Không mặc định mọi điểm ngoài ngưỡng thống kê đều là dữ liệu sai.

### 6.2. Xử lý dữ liệu và tạo đặc trưng

- Giữ nguyên dữ liệu gốc. Khi được phép biến đổi, dùng bảng làm việc hoặc cột mới để có thể đối chiếu với giá trị ban đầu.
- Với mỗi quyết định lọc, điền khuyết, gộp nhóm hoặc xử lý trùng lặp, nêu vấn đề, căn cứ chọn quy tắc, số lượng và tỷ lệ bản ghi bị ảnh hưởng, cùng nguy cơ làm lệch kết quả.
- Khi chuyển kiểu, đếm riêng giá trị thiếu từ đầu và giá trị mới bị mất do chuyển đổi. Khi nối bảng, kiểm tra khóa, số dòng trước và sau khi nối, bản ghi không khớp và nguy cơ nhân bản dòng.
- Với đặc trưng dẫn xuất, ghi rõ cột nguồn, công thức, đơn vị, miền giá trị hợp lệ và cách xử lý trường hợp không tính được. Ví dụ, nếu tính tuổi xe, giải thích mốc năm tham chiếu và loại năm dùng để tính. Không tự lấy năm chạy notebook làm mốc.
- Nếu tác vụ có mô hình dự báo, giữ nguyên tập đã chia theo yêu cầu. Chỉ ước lượng tham số tiền xử lý trên tập huấn luyện tương ứng, tránh dùng thông tin chưa có tại thời điểm dự báo và không dùng tập kiểm tra để chọn cấu hình.

### 6.3. Thống kê và diễn giải

- Nêu rõ đối tượng được tính, mẫu số của tỷ lệ, cách xử lý giá trị thiếu và số quan sát hợp lệ của từng nhóm. Giữ đơn vị và điều kiện lọc nhất quán khi so sánh.
- Giải thích vì sao thước đo phù hợp với câu hỏi và phân phối dữ liệu. Nếu có kiểm định, nêu giả thuyết, điều kiện áp dụng và ý nghĩa thực tế của mức chênh lệch.
- Phân biệt mối liên hệ quan sát được với quan hệ nhân quả. Khi diễn giải chênh lệch giá giữa các dòng xe, cân nhắc khác biệt về đời xe hoặc số km đã đi nếu có dữ liệu phù hợp.
- Giới hạn kết luận trong phạm vi nguồn, thời gian và mẫu quan sát. Không suy rộng từ một tập tin đăng sang toàn bộ thị trường nếu chưa có căn cứ.

## 7. Bảng, biểu đồ và nhận xét

- Mỗi bước quan trọng cần có đầu ra giúp kiểm tra kết quả, chẳng hạn kích thước bảng, số giá trị thiếu theo cột, số dòng trước và sau khi lọc hoặc thống kê theo nhóm.
- Chọn biểu đồ theo câu hỏi. Ghi tiêu đề cụ thể, nhãn trục, đơn vị, chú giải khi cần và quy mô mẫu nếu ảnh hưởng đến cách đọc. Dùng màu và thang đo nhất quán khi so sánh.
- Ghi rõ nếu biểu đồ chỉ hiển thị một phần dữ liệu, giới hạn trục, dùng thang log hoặc gộp nhóm ít quan sát. Không âm thầm loại ngoại lệ để hình dễ nhìn hơn.
- Sau khi có kết quả thực tế, viết nhận xét theo trình tự **phát hiện → số liệu hoặc hình minh chứng → ý nghĩa → giới hạn**. Dùng đúng đơn vị và đối chiếu số liệu trong nhận xét với bảng hoặc biểu đồ tương ứng.
- Khi chưa có kết quả, chỉ hướng dẫn cách đọc và nêu điều cần kiểm chứng. Không bịa số liệu, dựng biểu đồ giả, khẳng định xu hướng hoặc viết sẵn kết luận.
- Khi sửa code, chạy lại các cell bị ảnh hưởng và cập nhật nhận xét theo kết quả mới. Nếu chưa chạy được, đánh dấu rõ kết quả cũ có thể đã lỗi thời và không dùng chúng để kết luận.

## 8. Tự động chạy, kiểm tra và bàn giao

1. **Kiểm tra trước khi chạy.** Rà soát cấu trúc notebook, thứ tự khai báo biến, thư viện, kernel và đường dẫn. Kiểm tra các cell có thể ghi đè file, xóa dữ liệu hoặc gửi dữ liệu ra ngoài. Điều chỉnh nơi lưu kết quả khi cần để bảo toàn dữ liệu và file gốc.
2. **Chạy toàn bộ notebook.** Khởi động kernel mới và chạy lần lượt từ đầu đến cuối bằng `Run All` hoặc công cụ tương đương. Được thực thi các bước đọc và xử lý dữ liệu, trực quan hóa, kiểm định, huấn luyện, đánh giá và xuất kết quả đã có trong phạm vi tác vụ.
3. **Tự sửa lỗi và chạy lại.** Đọc thông báo lỗi, xác định nguyên nhân và sửa phần liên quan. Có thể chạy riêng từng cell để kiểm tra nhanh. Sau khi sửa code, chạy lại toàn bộ notebook trên kernel mới để xác nhận các cell hoạt động đúng thứ tự. Không bỏ qua cell lỗi, vô hiệu hóa kiểm tra hoặc thay đổi phương pháp để ép notebook chạy xong.
4. **Đối chiếu kết quả.** Kiểm tra số dòng, kiểu dữ liệu, giá trị thiếu, đơn vị, bảng, biểu đồ và file xuất theo yêu cầu. Xem xét các cảnh báo có thể ảnh hưởng đến kết luận. Không coi việc chạy hết cell là bằng chứng duy nhất cho tính đúng đắn của phân tích.
5. **Lưu notebook đã chạy.** Giữ `execution_count` và `outputs` thực tế của lần chạy hoàn chỉnh gần nhất, trừ khi người dùng yêu cầu xóa đầu ra. Kiểm tra lại định dạng `nbformat` và sự nhất quán giữa code, đầu ra và Markdown.
6. **Bàn giao.** Báo ngắn gọn file đã sửa, trạng thái lần chạy cuối, kết quả chính và nơi lưu đầu ra. Nếu chưa thể hoàn tất, nêu rõ bước bị chặn, nguyên nhân, cách đã thử và phần chưa kiểm chứng. Phân biệt kiểm tra tĩnh, chạy một phần và chạy toàn bộ.

## 9. Checklist trước khi hoàn thành

- [ ] Chỉ sửa đúng file và thực hiện đúng tác vụ được giao.
- [ ] Đường dẫn được tính từ thư mục gốc dự án và dùng được trên máy cá nhân. Các đầu vào bắt buộc có bước kiểm tra.
- [ ] Đã kiểm tra thứ tự thực thi trên kernel mới và xác định mọi phụ thuộc vào trạng thái cũ.
- [ ] Mỗi code cell xử lý có Markdown tiếng Việt giải thích ngay trước đó.
- [ ] Code được chia cell hợp lý, có chú thích và docstring khi cần.
- [ ] Đơn vị quan sát, đơn vị đo, mẫu số và điều kiện lọc được nêu rõ khi có liên quan.
- [ ] Các biến đổi được yêu cầu có căn cứ và có cách kiểm tra tác động trước và sau xử lý.
- [ ] Bảng và biểu đồ có hướng dẫn đọc. Nhận xét chỉ dựa trên kết quả đã có và đúng phạm vi mẫu.
- [ ] Dữ liệu gốc, kết quả hiện có và các tham số được bảo toàn ngoài phạm vi được phép sửa.
- [ ] Đã lưu đầu ra thực tế và báo cáo trạng thái chạy toàn bộ notebook hoặc nêu rõ phần chưa chạy được cùng lý do.
