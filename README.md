# CTAL-TA Study · ISTQB® v4.0

Ứng dụng tự học một người dùng, chạy trên máy cá nhân. Node.js, Express, SQLite, HTML/CSS/JavaScript. Không cần tài khoản, khóa API hoặc dịch vụ đám mây.

## Khởi động

Mở Terminal trong thư mục có `package.json`. Dùng Node.js 22.13 trở lên (khuyến nghị 22 LTS).

```sh
npm ci
npm start
```

Chỉ cần `npm ci` lúc cài lần đầu trên máy mới hoặc khi thay đổi thư viện. Mở **http://127.0.0.1:3030**. Dừng bằng Ctrl+C. Nếu cổng bận, trên macOS chạy `PORT=3031 npm start`. Ứng dụng dùng các thư viện và ảnh cục bộ nên có thể học khi mất Internet nếu máy chủ vẫn chạy.

## Học và thi

1. **Tổng quan**: chọn ngày thi để tính lùi 6 tuần. Chọn tuần và dùng mũi tên chuyển ngày. Đánh dấu công việc đã làm. Ngày thứ bảy mỗi tuần để nghỉ hoặc ôn.
2. **Tài liệu**: tìm trong toàn văn ngôn ngữ đang đọc, đổi Việt/Anh, lưu bài và ghi chú. Đánh dấu hoàn thành từng bài để cập nhật tiến độ 22 phần học. Mở mục PDF để xem hình thức hoặc ký hiệu ở trang gốc.
3. **Luyện tập**: chọn chương, bài, LO, cấp độ, số điểm, nguồn và tình trạng. Nút _Kiểm tra_ chốt câu hiện tại và mở lời giải. A1 nhập thứ tự, A5 và A6 gán từng mục. Mỗi chế độ có một lượt đang làm; có thể tiếp tục từ trang Tổng quan.
4. **Thi thử**: 45 câu tiếng Anh, 78 điểm, đạt từ 51. Thời gian 120 phút hoặc 150 phút nếu được thêm 25%. Đồng hồ không tạm dừng khi rời trang. Nếu đóng máy, lượt thi hết hạn sẽ được chốt ở lần truy cập API tiếp theo, tính đến đúng hạn chót. Chỉ các đáp án máy chủ đã lưu được chấm. [Quy định ISTQB](https://istqb.org/certifications/certified-tester-advanced-level-test-analyst/).
5. **Ôn lại**: câu sai hoặc bỏ trống khi nộp được hẹn sau 1 ngày. Trả lời đúng ở mỗi lần ôn sẽ chuyển sang các khoảng 3, 7, 14, 30 ngày; sai quay về 1 ngày. Cũng có thể luyện lại ngay. Ghi chú tự lưu khi rời ô.
6. **Thống kê**: xem lại lượt đã nộp, tỉ lệ đúng theo chương, LO và K-level. Biểu đồ điểm chỉ tính các lượt thi thử. Đề mẫu được dùng lại, nên chú trọng khả năng giải thích hơn điểm của lần làm lại.

## Dữ liệu

| Đường dẫn                                            | Nội dung                                                          |
| ---------------------------------------------------- | ----------------------------------------------------------------- |
| `public/plan.md`                                     | Lịch 36 buổi học và 6 ngày nghỉ                                   |
| `content/guide.md`                                   | Sổ tay tiếng Việt với ví dụ cho 36 mục tiêu                       |
| `CTAL-TA-v4.0-VI.md`                                 | Giáo trình tiếng Việt dạng một tệp, cần thư mục `assets` cùng cấp |
| `content/lessons.json`, `content/vi/`, `content/en/` | Danh mục và Markdown từng phần mà ứng dụng đọc                    |
| `content/questions/sample-exam.json`                 | 45 câu thi mẫu, lời giải và số trang nguồn                        |
| `content/questions/additional-questions.json`        | 8 câu bổ sung, 12 điểm, chỉ dùng luyện tập                        |
| `assets/`                                            | Ảnh trang, bảng và sơ đồ                                          |
| `database/study.sqlite`                              | Dữ liệu cục bộ, tạo ở lần khởi động đầu tiên                      |

Để sao lưu, dừng máy chủ rồi sao chép cả thư mục `database/`. Nếu nâng cấp, giữ lại thư mục này. Không giải nén bản mới đè lên ghi chú cá nhân. Để sửa nội dung hiển thị, sửa Markdown tương ứng trong `content/vi` hoặc `content/en`, rồi mở lại bài. Sửa JSON khi máy chủ đã dừng; giữ ID cũ để bảo toàn liên kết lịch sử. Khởi động lại để nạp đề. Các tệp tổng hợp không tự đồng bộ ngược vào từng bài.

Mỗi câu có `id`, `type`, `points`, `learningObjective`, `kLevel`, `question`, `options`, `correctAnswers`, `explanation`, `questionPage`, `answerPage`. Câu nhiều lựa chọn chấm đúng tập, không tính thứ tự hoặc điểm một phần. Với `order` và `match`, phần tử thứ i của `correctAnswers` tương ứng `slots[i]`, giá trị nằm trong `allowedValues`. JSON gốc chứa khóa đáp án, không nằm trong thư mục web tĩnh.

## Nguồn và lưu ý

Nguồn: ISTQB® CTAL-TA Syllabus, Sample Exam Questions và Sample Exam Answers v4.0 GA, 02/05/2025, do người dùng cung cấp. Bản quyền thuộc các tác giả và ISTQB® theo thông báo trong từng tài liệu. Dùng để tự học. Đây là đề mẫu, không phải ngân hàng đề thi thật.

Giáo trình, tình huống, lựa chọn và phần giải thích chi tiết tiếng Việt có sử dụng dịch máy cục bộ NLLB-200; chưa được chuyên gia thẩm định toàn văn. Phần ghi nhớ, ví dụ, tóm tắt lời giải và kế hoạch học là nội dung bổ sung. Đối chiếu tiếng Anh và ảnh PDF nếu thuật ngữ, công thức hay bảng có khác biệt.

- Câu 14: khóa gốc trang 9 ghi C nhưng hai cấu hình trong giải thích khớp i và ii (A) ở đề trang 17. Web chấm theo khóa C và ghi rõ mâu thuẫn khi xem kết quả.
- Câu 25: câu cuối của lời giải ghi T thay vì S. Đáp án D không đổi.

## Kiểm tra kỹ thuật

```sh
npm test
npm run test:browser
```

Lệnh thứ hai cần Google Chrome. Cả hai dùng SQLite trong bộ nhớ, không ghi kết quả vào hồ sơ học thật. Không cần chạy Python để sử dụng web. Các script Python trong `scripts/` chỉ phục vụ tái tạo nội dung từ Markdown gốc: `translate.py` cần CTranslate2, SentencePiece và thư mục mô hình `JustFrederik/nllb-200-distilled-600M-ct2-int8`; `build.py` nhận cùng thư mục chứa cache `translations.jsonl`. Chạy lại sẽ ghi đè các tệp nội dung sinh tự động.
