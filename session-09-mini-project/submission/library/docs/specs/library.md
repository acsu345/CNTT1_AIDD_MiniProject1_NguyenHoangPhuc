# Đặc tả chương trình quản lý thư viện câu lạc bộ đọc sách

Người duyệt: Nguyễn Hoàng Phúc · Trạng thái: đã duyệt

## User story

- Là thủ thư câu lạc bộ đọc sách (chị Ngọc), mình muốn có chương trình dòng lệnh quản lý mượn trả sách theo quy định (hạn trả 14 ngày, tối đa 3 cuốn/bạn đọc, chặn mượn khi có sách quá hạn) và liệt kê phiếu quá hạn, để thay thế việc ghi chép và dò sổ tay cuối tuần.
- Là thủ thư câu lạc bộ đọc sách, mình muốn tra cứu nhanh sách theo chủ đề trong tên sách hoặc theo tên tác giả (không phân biệt hoa thường và dấu tiếng Việt) kèm số bản còn lại, để trả lời ngay khi các bạn nhắn hỏi thư viện có sách phù hợp hay không.

## Tiêu chí chấp nhận

1. Xem toàn bộ danh sách sách và số bản còn theo thứ tự trong dữ liệu: `node scripts/try.js books` → lần lượt 8 dòng `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2`, `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1`, `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3`, `S04 | Cơ sở dữ liệu | Phạm Thị Lan | còn 1/2`, `S05 | Kỹ năng thuyết trình | Đỗ Hoàng Yến | còn 1/1`, `S06 | Git cho người mới | Vũ Đức Anh | còn 1/2`, `S07 | Thiết kế giao diện web | Hoàng Mai Phương | còn 0/1`, `S08 | Toán rời rạc | Bùi Thanh Tâm | còn 1/2` → mã thoát 0.
2. Mượn sách hợp lệ với mã viết thường, tạo phiếu mới từ mã lớn nhất cộng 1, hạn trả sau 14 ngày (phiếu đến hạn đúng hôm nay như của BD05 không bị tính là quá hạn): `node scripts/try.js borrow s03 bd05` → `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027` → mã thoát 0.
3. Mượn sách làm giảm số bản còn khi kiểm tra liên tiếp trên cùng bản sao: `node scripts/try.js borrow S03 BD05 + books` → `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027` và `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 1/3` → mã thoát 0.
4. Lỗi thiếu tham số khi mượn sách: `node scripts/try.js borrow S01` → `Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>` → mã thoát 1.
5. Lỗi không tồn tại mã sách (in lại đúng chữ đã bỏ khoảng trắng hai đầu, giữ nguyên hoa thường người dùng gõ): `node scripts/try.js borrow s99 BD01` → `Không có sách s99` → mã thoát 1.
6. Lỗi không tồn tại mã bạn đọc (kiểm tra mã sách trước mã bạn đọc khi cả hai cùng không tồn tại): `node scripts/try.js borrow S99 BD09` → `Không có sách S99` → mã thoát 1.
7. Lỗi không tồn tại mã bạn đọc khi mã sách hợp lệ: `node scripts/try.js borrow S01 bd09` → `Không có bạn đọc bd09` → mã thoát 1.
8. Lỗi bạn đọc đang có phiếu quá hạn (ưu tiên kiểm tra trước lỗi sách hết bản): `node scripts/try.js borrow S02 BD04` → `BD04 có sách quá hạn, cần trả trước khi mượn` → mã thoát 1.
9. Lỗi bạn đọc đang giữ đủ 3 cuốn chưa trả: `node scripts/try.js borrow S03 BD03` → `BD03 đang mượn 3 cuốn, không mượn thêm được` → mã thoát 1.
10. Lỗi sách đã hết bản: `node scripts/try.js borrow S02 BD05` → `Sách S02 đã hết bản` → mã thoát 1.
11. Báo lỗi khi mượn không làm thay đổi dữ liệu: `node scripts/try.js borrow S02 BD05 + books` → `Sách S02 đã hết bản` và `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1` → mã thoát 0.
12. Trả sách đúng hạn (bao gồm phiếu viết thường và phiếu có hạn trả đúng hôm nay): `node scripts/try.js return pm004` → `Đã trả phiếu PM004: S03 của BD03` → mã thoát 0.
13. Trả sách đúng ngày hạn chót không tính trễ hạn: `node scripts/try.js return PM008` → `Đã trả phiếu PM008: S01 của BD05` → mã thoát 0.
14. Trả sách trễ hạn tính số ngày từ hạn trả tới hôm nay: `node scripts/try.js return PM003` → `Đã trả phiếu PM003: S04 của BD04 (trễ 8 ngày)` → mã thoát 0.
15. Lỗi thiếu mã phiếu khi trả sách: `node scripts/try.js return` → `Cách dùng: node src/app.js return <mã phiếu>` → mã thoát 1.
16. Lỗi không tồn tại mã phiếu khi trả sách: `node scripts/try.js return pm999` → `Không có phiếu pm999` → mã thoát 1.
17. Lỗi phiếu đã được trả trước đó: `node scripts/try.js return PM001` → `Phiếu PM001 đã trả ngày 02/12/2026` → mã thoát 1.
18. Xem danh sách phiếu quá hạn (hạn sớm trước, cùng hạn theo mã phiếu): `node scripts/try.js overdue` → hai dòng `PM003 | S04 | BD04 | hạn 10/12/2026 | trễ 8 ngày` và `PM009 | S07 | BD02 | hạn 15/12/2026 | trễ 3 ngày` → mã thoát 0.
19. Không còn phiếu quá hạn sau khi đã trả hết phiếu trễ: `node scripts/try.js return PM003 + return PM009 + overdue` → `Không có phiếu quá hạn` → mã thoát 0.
20. Tìm sách nhiều từ không cần ngoặc kép, không phân biệt hoa thường và dấu tiếng Việt theo tên sách (kể cả khi sách còn 0 bản để biết còn hay hết): `node scripts/try.js search du lieu` → hai dòng `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1` và `S04 | Cơ sở dữ liệu | Phạm Thị Lan | còn 1/2` → mã thoát 0.
21. Tìm sách theo từ khóa có dấu và viết hoa: `node scripts/try.js search Mạng` → `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3` → mã thoát 0.
22. Tìm sách theo tên tác giả không dấu có chữ đ: `node scripts/try.js search do hoang yen` → `S05 | Kỹ năng thuyết trình | Đỗ Hoàng Yến | còn 1/1` → mã thoát 0.
23. Tìm sách không có kết quả phù hợp: `node scripts/try.js search python` → `Không tìm thấy sách cho "python"` → mã thoát 0.
24. Lỗi thiếu từ khóa khi dùng lệnh tìm kiếm: `node scripts/try.js search` → `Cách dùng: node src/app.js search <từ khóa>` → mã thoát 1.
25. Lỗi lệnh không hợp lệ in khối hướng dẫn gồm đủ 5 lệnh: `node scripts/try.js delete-all` → `Cách dùng:` và `search <từ khóa>` → mã thoát 1.

## Ngoài phạm vi

- Không bổ sung các lệnh thêm, sửa, xóa đầu sách (`data/books.json`) hoặc bạn đọc (`data/readers.json`).
- Không thay đổi cấu trúc trường của `data/books.json`, `data/readers.json`, `data/loans.json`.
- Không hỗ trợ gia hạn thời gian mượn sách hay tính tiền phạt quá hạn.
- Không hỗ trợ tìm kiếm theo mã sách, tách nhiều từ khóa rời không liền nhau, hay phân trang kết quả.
- Không xây dựng giao diện web/GUI; chỉ chạy dưới dạng CLI Node.js CommonJS thuần, không cài gói ngoài.
- Không sửa `docs/contract.md`, `test/contract.test.js`, `scripts/try.js`, `package.json` và không ghi trực tiếp vào `data/*.json`.
