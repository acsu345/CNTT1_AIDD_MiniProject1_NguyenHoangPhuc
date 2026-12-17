# Quy ước repo Thư viện sách

## Lệnh
- Chạy bộ test hợp đồng: `npm test`
- Chạy thử app trên bản sao dữ liệu (`TODAY=2026-12-18`): `node scripts/try.js books`
- Chạy thử tìm kiếm sách theo từ khóa: `node scripts/try.js search du lieu`
- Chạy nhiều lệnh liên tiếp trên cùng bản sao: `node scripts/try.js borrow S03 BD05 + books`
- Chạy trực tiếp app theo cú pháp: `node src/app.js <lệnh> [tham số]`

## Cấu trúc thư mục
- `src/app.js`: điểm vào CLI (`run(params)` trả `{ code, lines, errors }`)
- `src/store.js`: `readData`, `writeData` đọc ghi JSON trong `data/` hoặc `APP_DATA`
- `src/dates.js`: `today`, `isDate`, `addDays`, `daysBetween`, `formatDate`
- `data/`: dữ liệu thật (`books.json`, `readers.json`, `loans.json`)
- `docs/contract.md`: hợp đồng cố định 4 lệnh (`books`, `borrow`, `return`, `overdue`)
- `scripts/try.js`: chạy thử trên bản sao an toàn
- `test/contract.test.js`: bộ test hợp đồng 18 ca

## Quy ước code
- Node.js thuần CommonJS (`require` / `module.exports`), giữ cấu trúc `run(params)` của `src/app.js`.
- Đọc và ghi JSON bắt buộc qua `readData` và `writeData` trong `src/store.js`, không đọc ghi trực tiếp `data/`.
- Lấy ngày hiện tại bắt buộc qua `today()` trong `src/dates.js` để tôn trọng `TODAY`.
- Thành công in ra `console.log` và mã thoát 0; lỗi người dùng in 1 dòng `console.error`, mã thoát 1, dữ liệu không đổi.
- Mã sách, mã bạn đọc, mã phiếu nhập vào không phân biệt hoa thường và bỏ khoảng trắng hai đầu; kết quả in đúng chữ hoa của dữ liệu, câu "Không có ..." in lại chữ đã bỏ khoảng trắng hai đầu.
- Kiểm tra mọi câu chữ, thứ tự kiểm lỗi, định dạng ngày `dd/mm/yyyy` đúng từng chữ theo `docs/contract.md`.

## Không được làm
- Không sửa tay hoặc để lệnh thử làm thay đổi tệp trong `data/`.
- Không sửa `docs/contract.md`, `test/contract.test.js`, `scripts/try.js`, `package.json`.
- Không cài thêm gói npm (`npm install`), không dùng thư viện ngoài Node chuẩn.
- Không tự ý chạy `git add` hay `git commit` nếu chưa được người dùng yêu cầu trực tiếp.
- Không gộp mã từ bài khác; giữ hàm ngắn, tách module rõ ràng trong `src/`.
