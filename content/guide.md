# Sổ tay CTAL-TA · 36 mục tiêu học tập

Ghi chú ôn tập bổ sung, không phải nguyên văn ISTQB. Với K2 hãy giải thích bằng ví dụ; K3 cần tự lập bảng, vẽ mô hình hoặc thực hiện phép tính; K4 cần phân tích tình huống và bảo vệ lựa chọn.

## 1. Công việc của Test Analyst

### 1.1.1 Vòng đời phát triển (SDLC)

So sánh **thời điểm tham gia** và **phạm vi công việc**. Trong mô hình tuần tự, TA có thể review yêu cầu từ sớm. Với phát triển tăng dần, mỗi phần tăng thêm đều cần được phân tích, thiết kế, triển khai và thực thi kiểm thử. Không suy ra các phần tăng thêm phải có cùng thời lượng.

### 1.2.1 Phân tích kiểm thử (Test Analysis)

Trả lời “kiểm thử cái gì?”. Làm rõ mục tiêu và cách tiếp cận, xem cơ sở kiểm thử có kiểm chứng được không, xác định điều kiện rồi mời bên liên quan xem xét. Ví dụ: “giảm giá theo tuổi” là tính năng; “khách dưới 18 tuổi được giảm giá” là điều kiện có thể kiểm tra.

### 1.2.2 Thiết kế kiểm thử (Test Design)

Trả lời “kiểm thử thế nào?”. Chọn dữ liệu, kết quả mong đợi, mức chi tiết và yêu cầu môi trường. Với tuổi nguyên và ngưỡng dưới 18, hai giá trị sát biên là 17 và 18. Chọn giá trị khác với nạp dữ liệu vào kho.

### 1.2.3 Triển khai kiểm thử (Test Implementation)

Biến thiết kế thành thứ có thể chạy: tạo dữ liệu thực tế, sắp xếp ca thành bộ, viết thủ tục hoặc kịch bản và kiểm tra môi trường. Hãy hỏi: công việc này đang chuẩn bị cho lần chạy hay đã chạy đối tượng kiểm thử?

### 1.2.4 Thực thi kiểm thử (Test Execution)

Chạy, so sánh, ghi nhận và điều tra bất thường. Khi tự động hóa báo đỏ, thử tái hiện thủ công để phân biệt lỗi sản phẩm với dữ liệu, môi trường hoặc kịch bản. Không mặc định mỗi lần báo đỏ là một lỗi sản phẩm mới.

### 1.3.1 Mức trừu tượng của ca kiểm thử (Test Case)

Mức cao: “đơn đủ điều kiện giảm giá”. Mức thấp: “đơn 500.000 đồng, giảm 10%, còn 450.000 đồng”. Dựa vào mức cụ thể của dữ liệu và kết quả chứ không dựa vào số bước hay việc có tự động hóa.

### 1.3.2 Chất lượng ca kiểm thử (Test Case Quality)

Để người khác đọc và chạy thử. Họ có hiểu thuật ngữ, biết điều kiện ban đầu, xác định được kết quả và truy về yêu cầu không? Không bắt buộc mọi ca mức cao phải có giá trị cụ thể.

### 1.3.3 Yêu cầu môi trường (Test Environment)

Ghi phiên bản, cấu hình, quyền truy cập, thời điểm sẵn sàng, khả năng đặt lại và giao diện mô phỏng. Với máy đọc thẻ ảo, chỉ nói “giống thiết bị thật” chưa đủ nếu nhóm phát triển không có đặc tả giao tiếp.

### 1.3.4 Nguồn xác định kết quả mong đợi (Test Oracle)

Oracle giúp quyết định kết quả thực tế có đúng không. Khi thay hệ thống tính cước, có thể chạy song song bản cũ trên cùng dữ liệu. Phải loại trừ khác biệt do thay đổi yêu cầu và lưu ý cả hai bản có thể cùng sai.

### 1.3.5 Dữ liệu kiểm thử (Test Data)

Xem xét tính đại diện, độ bao phủ, bảo mật, khả năng tái sử dụng và quan hệ giữa các bảng. Ẩn danh có thể làm mất các mẫu hiếm; hãy kiểm tra lại phân bố sau biến đổi.

### 1.3.6 Kiểm thử dựa trên từ khóa (Keyword-Driven Testing)

Tách thao tác khỏi xác minh. Ví dụ: tạo hàng đợi, thêm A và B, lấy ra một phần tử, kiểm tra B ở đầu. Duyệt từng lệnh và theo dõi trạng thái; chỉ dùng từ khóa đã cung cấp.

### 1.3.7 Công cụ quản lý tài sản kiểm thử (Testware)

Phân biệt quản lý ca và lượt chạy, quản lý lỗi, quản lý cấu hình, quản lý dữ liệu. Khi đề hỏi về một công cụ, đối chiếu đối tượng mà công cụ quản lý, không chỉ nhìn người sử dụng.

## 2. Rủi ro

### 2.1.1 Phân tích rủi ro (Risk Analysis)

Hỏi người dùng quy trình có thể hỏng ở đâu và hậu quả với nghiệp vụ là gì. Tách xác suất xảy ra khỏi mức tác động. Xác định và đánh giá rủi ro khác với chọn biện pháp giảm thiểu.

### 2.2.1 Phân tích tác động (Impact Analysis)

Theo đường thay đổi → chức năng → rủi ro → ca hồi quy. Lọc trước khi xếp ưu tiên. Nếu hai ca cùng bao phủ một rủi ro, đừng đếm đôi khi tính phần rủi ro còn lại. Xem thêm lịch sử lỗi và các sửa đổi gần đây.

## 3. Phân tích và thiết kế

### 3.1.1 Kiểm thử miền (Domain Testing)

Với x nguyên và x ≤ 20, điểm ON là 20, OFF là 21, IN có thể là 18, OUT là 23. Với x < 20, ON là 19 và OFF là 20. Xét từng biên và giữ các điều kiện khác thỏa mãn. Phân biệt bao phủ đơn giản (ON/OFF) và tin cậy (thêm IN/OUT); kiểm tra xem một điểm có thể dùng cho nhiều biên hay không.

### 3.1.2 Kiểm thử tổ hợp (Combinatorial Testing)

Base Choice: lấy cấu hình cơ sở rồi chỉ đổi một tham số mỗi lần. Với 3 × 3 × 2 giá trị độc lập cần 1 + 2 + 2 + 1 = 6 ca thay vì 18. Pairwise cần mọi cặp giá trị của hai tham số khác nhau; tích hai kích thước lớn nhất chỉ là cận dưới, phải kiểm tra các cặp còn lại.

### 3.1.3 Kiểm thử ngẫu nhiên (Random Testing)

Lấy mẫu đều chưa chắc phản ánh cách người dùng thực sự thao tác. Có thể hướng việc sinh dữ liệu tới vùng ít được kiểm thử hoặc rủi ro cao. Ghi hạt giống và dữ liệu để tái hiện lỗi; nhiều mẫu không tự chứng minh đủ bao phủ.

### 3.2.1 Kiểm thử CRUD

Lập ma trận thực thể × tạo, đọc, cập nhật, xóa. Sau khi đổi địa chỉ giao hàng, đọc lại ở hồ sơ và trang thanh toán. Chỉ chạy cập nhật thành công chưa chứng minh mọi nơi đọc được dữ liệu mới.

### 3.2.2 Chuyển trạng thái (State Transition Testing)

Một 1-switch là **hai chuyển tiếp liên tiếp**, không phải một cạnh. Với A → B → C, kiểm tra điều kiện gác của cả hai cạnh có thể cùng thỏa mãn trong một lần đi hay không. Khi đếm round trip, chú ý trạng thái xuất phát; không cộng lặp cùng đường đã đi.

### 3.2.3 Kiểm thử theo kịch bản (Scenario-Based Testing)

Vẽ luồng chính, nhánh thay thế và ngoại lệ. Khi đặt vé, thanh toán thành công, thất bại và thử lại là các đường khác nhau. Đếm kịch bản khả thi, không đếm số ô trên sơ đồ.

### 3.3.1 Bảng quyết định (Decision Table Testing)

Mỗi cột là một quy tắc. Chỉ gộp các quy tắc có cùng hành động và khác nhau ở điều kiện có thể bỏ qua. Với k dấu “–” độc lập, một cột biểu diễn 2^k tổ hợp nhị phân. Tìm vùng chồng lấn cho kết quả trái nhau và vùng còn thiếu.

### 3.3.2 Kiểm thử biến hình (Metamorphic Testing)

Xác định quan hệ giữa lần chạy gốc và lần chạy tiếp theo. Nếu chỉ hoán vị đầu vào, kết quả sắp xếp phải như nhau. Vi phạm quan hệ cho thấy có vấn đề; thỏa mãn một quan hệ không đảm bảo kết quả đúng tuyệt đối.

### 3.4.1 Bản định hướng phiên kiểm thử (Test Charter)

Viết theo mẫu: khám phá **đối tượng** bằng **nguồn lực** để tìm **thông tin**. Ví dụ: khám phá thanh toán bằng mạng chập chờn để tìm giao dịch trùng. Đủ rõ để định hướng nhưng không ép người kiểm thử vào một chuỗi bước cố định.

### 3.4.2 Danh sách kiểm tra (Checklist)

Mỗi mục nên có thể quan sát và trả lời. Thay “giao diện tốt không?” bằng “khi phóng to chữ, nút tiếp tục còn đọc và bấm được không?”. Kiểm tra mục mới có thực sự liên quan đến thay đổi hay chỉ lặp chức năng đã có.

### 3.4.3 Kiểm thử cộng đồng (Crowd Testing)

Cộng đồng giúp tiếp cận nhiều thiết bị, địa phương và người dùng. Cân nhắc dữ liệu nhạy cảm, khả năng tái hiện, chi phí xử lý báo cáo trùng và mức độ kiểm soát điều kiện chạy.

### 3.5.1 Chọn kỹ thuật theo rủi ro (Technique Selection)

Gạch dưới dữ kiện: nhiều cấu hình → tổ hợp; quy tắc nghiệp vụ → bảng quyết định; thứ tự sự kiện → trạng thái; khó biết đầu ra nhưng có quan hệ bất biến → biến hình. Chỉ chọn theo thông tin đề cho.

### 3.5.2 Tự động hóa thiết kế (Test Design Automation)

Sinh ca từ mô hình giúp kiểm tra độ bao phủ và làm lộ vấn đề trong mô hình sớm. Đổi lại cần duy trì mô hình và xác minh kết quả sinh ra. Phân biệt sinh ca, tự động chạy ca và tự động đánh giá kết quả.

## 4. Đặc tính chất lượng

### 4.1.1 Kiểm thử chức năng (Functional Testing)

Đủ: có tất cả bộ lọc đã yêu cầu không? Đúng: lọc khoảng giá có trả đúng sản phẩm không? Phù hợp: bộ lọc có giúp người mua tìm sản phẩm để hoàn thành tác vụ không?

### 4.2.1 Tính dễ sử dụng (Usability)

Chọn người đại diện và nhiệm vụ thực tế, quan sát mà không hướng dẫn cách bấm. TA có thể cung cấp kịch bản và dữ liệu nghiệp vụ cho chuyên gia UX. Không chỉ chọn người đã rất quen với hệ thống.

### 4.3.1 Khả năng thích nghi và cài đặt (Flexibility)

Thích nghi: thay đổi hệ điều hành, trình duyệt hoặc tài nguyên. Cài đặt: cài mới, cập nhật, khôi phục hoặc gỡ bỏ. Phân biệt việc phần mềm thích nghi với môi trường và việc người dùng học cách sử dụng.

### 4.4.1 Khả năng liên tác (Interoperability)

Phải trao đổi **và sử dụng được** thông tin. Ví dụ cửa hàng gửi đơn sang đơn vị vận chuyển; kiểm tra cả mã đơn, địa chỉ và cách hệ thống nhận diễn giải dữ liệu, không chỉ mã HTTP.

## 5. Phòng ngừa lỗi

### 5.1.1 Thực hành phòng ngừa (Defect Prevention)

Làm rõ ví dụ và phản ví dụ với nghiệp vụ trước khi lập trình. Phân biệt ngăn lỗi được đưa vào sản phẩm với tìm lỗi đã có. Kiểm thử động hữu ích cho phát hiện nhưng diễn ra sau khi có phần mềm chạy được.

### 5.2.1 Mô hình hóa để tìm lỗi (Modeling)

Chuyển yêu cầu mô tả bằng lời thành bảng hoặc sơ đồ. Với máy bán hàng, nếu hai quy tắc cùng áp dụng khi đủ tiền nhưng dẫn tới hai hành động trái nhau, hãy nêu điều kiện gây mâu thuẫn.

### 5.2.2 Kỹ thuật review (Review Techniques)

Checklist dùng danh sách câu hỏi; theo kịch bản lần theo quy trình; theo vai trò tập trung vào mối quan tâm của một nhóm. Khi đánh giá phát hiện, tách lỗi thực sự khỏi sở thích hay một tính năng không được yêu cầu.

### 5.3.1 Phân tích kết quả (Defect Detection Percentage)

DDP = D / (D + E) × 100%, với D là lỗi phát hiện trong giai đoạn và E là lỗi lọt khỏi giai đoạn đó, được phát hiện sau. Nếu D = 12, E = 3 thì DDP = 80%. Khi so sánh thành phần khác kích thước, xem mật độ lỗi thay vì chỉ nhìn số lỗi.

### 5.3.2 Phân loại lỗi và nguyên nhân gốc (Root Cause Analysis)

Gom lỗi theo loại, nơi phát sinh hoặc nguyên nhân nghi ngờ để tìm mẫu lặp. Ví dụ nhiều lỗi biên cùng xuất phát từ yêu cầu mơ hồ: thêm ví dụ sát biên khi review. Phân loại giúp định hướng điều tra, không tự chứng minh nguyên nhân.
