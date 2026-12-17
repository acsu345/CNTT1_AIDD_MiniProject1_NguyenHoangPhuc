# Kế hoạch triển khai CLI Quản lý thư viện câu lạc bộ đọc sách

> **Dành cho agent thực thi:** Sử dụng quy trình TDD theo từng task bên dưới (`superpowers:executing-plans` hoặc `superpowers:subagent-driven-development`). Dùng dấu `- [ ]` để theo dõi từng bước. Không tự ý `git add` hay `git commit` ở cuối mỗi task.

**Goal:** Xây dựng ứng dụng dòng lệnh quản lý mượn/trả sách thư viện gồm 4 lệnh hợp đồng (`books`, `borrow`, `return`, `overdue`) và lệnh tra cứu `search` bằng Node.js CommonJS thuần.

**Architecture:** Tách logic dùng chung (chuẩn hóa mã/tiếng Việt, tính số bản còn, kiểm tra quá hạn, sinh mã phiếu mới, định dạng dòng sách) vào `src/domain.js`; mỗi lệnh nằm trong một module riêng tại `src/commands/` (`books.js`, `borrow.js`, `return.js`, `overdue.js`, `search.js`) và được điều phối qua `run(params)` trong `src/app.js`. Mọi thao tác đọc/ghi dữ liệu đi qua `src/store.js`, mọi phép tính ngày đi qua `src/dates.js`.

**Tech Stack:** Node.js v22 CommonJS thuần (không phụ thuộc ngoài), `node:test`, `node:assert`.

**Spec:** `docs/specs/library.md`

## Ràng buộc toàn cục (Global Constraints)

- Chỉ dùng Node.js CommonJS thuần (`require` / `module.exports`), không cài gói npm ngoài, không sửa `package.json`, `docs/contract.md`, `test/contract.test.js`, `scripts/try.js`, hoặc `data/*.json`.
- Đọc/ghi JSON bắt buộc qua `readData` và `writeData` trong `src/store.js`; lấy ngày hiện tại bắt buộc qua `today()` và tính ngày qua `addDays`, `daysBetween`, `formatDate` trong `src/dates.js`.
- Giữ cấu trúc `run(params)` trả `{ code, lines, errors }` trong `src/app.js`: thành công in bằng `console.log` và thoát mã `0`; lỗi người dùng in đúng 1 dòng bằng `console.error` (không in `console.log`), thoát mã `1`, dữ liệu không đổi.
- Mã sách, mã bạn đọc, mã phiếu nhập vào được bỏ khoảng trắng hai đầu (`trim()`) và không phân biệt hoa thường khi tra cứu; câu thành công dùng mã viết hoa từ dữ liệu; câu lỗi `"Không có ..."` in lại đúng chuỗi đã `trim()` (giữ nguyên hoa thường người dùng gõ).
- Ngày lưu dạng `YYYY-MM-DD`, ngày in cho người đọc dạng `dd/mm/yyyy`.

## Trọng tâm rà soát (Review Focus)

1. **Mã có khoảng trắng hai đầu (`"  s03  "`, `"  s99  "`):** cắt khoảng trắng hai đầu trước khi kiểm tra rỗng/tra cứu và in lại đúng phần đã cắt trong câu `"Không có ..."` (ví dụ `Không có sách s99`), không in dư dấu cách.
2. **Tham số chỉ gồm khoảng trắng (`"   "`):** bị coi là thiếu tham số và trả về câu `Cách dùng:` của lệnh tương ứng (mã thoát `1`), không lọt qua thành lỗi `"Không có ..."`.
3. **Thay đổi biến môi trường `TODAY`:** mọi kiểm tra quá hạn, hạn trả và số ngày trễ phải dùng `today()` thay vì cố định `'2026-12-18'` (ví dụ `TODAY=2026-12-19` khiến `PM008` hạn `2026-12-18` bị tính trễ 1 ngày và `BD05` không được mượn thêm).
4. **Thứ tự sắp xếp phiếu quá hạn cùng hạn trả và trường hợp dữ liệu `loans` rỗng:** khi nhiều phiếu quá hạn có cùng `due_date`, sắp theo `code` tăng dần; khi `loans.json` rỗng (`[]`), `nextLoanCode([])` trả `'PM001'`.
5. **Từ khóa `search` nhiều dấu cách thừa, chữ `Đ`/`đ`, và từ khóa là mã sách:** chuẩn hóa tiếng Việt xử lý `Đ`/`đ` -> `d`, bỏ dấu NFD, gộp khoảng trắng liên tiếp; tìm theo mã sách như `S01` không khớp tên/tác giả nên trả `Không tìm thấy sách cho "S01"`.

---

### Task 1: Module dùng chung `src/domain.js` và lệnh `books`

**Files:**
- Create: `src/domain.js`
- Create: `src/commands/books.js`
- Modify: `src/app.js`
- Create: `test/library.test.js`

**Interfaces:**
- Consumes: Không có từ task trước (dùng sẵn `readData` từ `src/store.js`).
- Produces:
  - `src/domain.js`:
    - `trimInput(raw)` -> `string` (trả `String(raw == null ? '' : raw).trim()`)
    - `findByCode(items, rawCode)` -> `object | undefined` (so khớp `item.code.toUpperCase() === trimInput(rawCode).toUpperCase()`)
    - `availableCopies(book, loans)` -> `number` (`book.copies` trừ số phần tử trong `loans` có `loan.book === book.code && loan.return_date === null`)
    - `formatBookLine(book, loans)` -> `string` (trả `` `${book.code} | ${book.name} | ${book.author} | còn ${availableCopies(book, loans)}/${book.copies}` ``)
  - `src/commands/books.js`:
    - `listBooks()` -> `{ code: 0, lines: string[] }`
  - `src/app.js`:
    - `run(params)` điều phối lệnh `'books'` tới `listBooks()`.

- [ ] **Step 1: Viết test thất bại cho `src/domain.js` và lệnh `books` trong `test/library.test.js`**

Tạo `test/library.test.js` dùng `node:test`, `node:assert`, helper `runWithClone(commandList, today)` sao chép `data/` vào `os.tmpdir()` (xóa trong `finally` để không đụng `data/`) và các ca test:
- `domain: trimInput và findByCode không phân biệt hoa thường, bỏ khoảng trắng hai đầu` (kiểm tra `trimInput('  s03  ') === 's03'`, `trimInput(undefined) === ''`, `findByCode(books, '  s03  ').code === 'S03'`).
- `domain: availableCopies và formatBookLine tính đúng số bản còn` (S01 còn 1/2, S02 còn 0/1, S03 còn 2/3).
- `cli books: trả về đủ 8 dòng sách theo thứ tự dữ liệu, mã thoát 0`.

- [ ] **Step 2: Chạy test mới để xác nhận đang fail**

Run: `node --test test/library.test.js`
Expected: FAIL với lỗi `Cannot find module '../src/domain'` (3 tests failed).

- [ ] **Step 3: Tạo `src/domain.js`, `src/commands/books.js` và nối lệnh `books` vào `src/app.js`**

- Trong `src/domain.js`: cài đặt và export `trimInput`, `findByCode`, `availableCopies`, `formatBookLine`.
- Trong `src/commands/books.js`: đọc `books` và `loans` bằng `readData('books')` và `readData('loans')`, map qua `formatBookLine(book, loans)` và trả `{ code: 0, lines }`.
- Trong `src/app.js`: đọc `const [cmd, ...args] = params || [];`, nếu `cmd === 'books'` thì trả `listBooks()`, các trường hợp khác giữ trả `{ code: 1, errors: USAGE }`.

- [ ] **Step 4: Chạy unit/CLI test cho Task 1 và nghiệm thu tiêu chí 1 của spec**

Run: `node --test test/library.test.js`
Expected: PASS — 3 tests in `test/library.test.js` passed (0 failed).

- Kiểm tra tiêu chí 1:
Run: `node scripts/try.js books`
Expected:
```text
S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2
S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1
S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3
S04 | Cơ sở dữ liệu | Phạm Thị Lan | còn 1/2
S05 | Kỹ năng thuyết trình | Đỗ Hoàng Yến | còn 1/1
S06 | Git cho người mới | Vũ Đức Anh | còn 1/2
S07 | Thiết kế giao diện web | Hoàng Mai Phương | còn 0/1
S08 | Toán rời rạc | Bùi Thanh Tâm | còn 1/2
mã thoát 0
```

- [ ] **Step 5: Dừng để người dùng xem diff**

Chạy `git status` và `git diff` để người dùng kiểm tra thay đổi của Task 1. Không chạy `git add` hoặc `git commit`.

---

### Task 2: Lệnh `borrow <mã sách> <mã bạn đọc>`

**Files:**
- Modify: `src/domain.js`
- Create: `src/commands/borrow.js`
- Modify: `src/app.js`
- Modify: `test/library.test.js`

**Interfaces:**
- Consumes (từ Task 1): `trimInput(raw)`, `findByCode(items, rawCode)`, `availableCopies(book, loans)` trong `src/domain.js`; bộ điều phối `run(params)` trong `src/app.js`.
- Produces:
  - `src/domain.js` (bổ sung):
    - `activeLoansByReader(loans, readerCode)` -> `object[]` (các phiếu có `loan.reader === readerCode && loan.return_date === null`)
    - `isOverdueLoan(loan, currentDate)` -> `boolean` (`loan.return_date === null && daysBetween(loan.due_date, currentDate) > 0`)
    - `nextLoanCode(loans)` -> `string` (`'PM' + String(maxNum + 1).padStart(3, '0')`, với `loans` rỗng trả `'PM001'`)
  - `src/commands/borrow.js`:
    - `borrowBook(args)` -> `{ code: 0, lines: string[] } | { code: 1, errors: string[] }`
  - `src/app.js`:
    - `run(params)` điều phối lệnh `'borrow'` tới `borrowBook(args)`.

- [ ] **Step 1: Viết test thất bại cho helper mượn sách và toàn bộ ca hợp lệ/lỗi của `borrow` trong `test/library.test.js`**

Thêm vào `test/library.test.js`:
- `domain: activeLoansByReader, isOverdueLoan (đúng hạn hôm nay không quá hạn), nextLoanCode (PM009 -> PM010 và [] -> PM001)`.
- Các ca CLI `borrow` (mã viết thường `s03 bd05`, nối chuỗi `borrow S03 BD05 + books`, thiếu tham số, tham số toàn khoảng trắng `'   '`, `s99 BD01` có khoảng trắng `'  s99  '`, `S99 BD09` kiểm sách trước bạn đọc, `S01 bd09`, `S02 BD04` ưu tiên quá hạn trước hết bản, `S03 BD03` giữ đủ 3 cuốn, `S02 BD05` hết bản, báo lỗi không đổi dữ liệu, và ca `TODAY=2026-12-19` khiến `BD05` có `PM008` quá hạn nên bị chặn mượn `S03`).

- [ ] **Step 2: Chạy test để xác nhận các test `borrow` đang fail**

Run: `node --test test/library.test.js`
Expected: FAIL — `isOverdueLoan is not a function` / các ca `borrow` nhận `USAGE` thay vì kết quả mượn sách.

- [ ] **Step 3: Bổ sung helper vào `src/domain.js`, tạo `src/commands/borrow.js` và nối vào `src/app.js`**

- Trong `src/domain.js`: thêm `activeLoansByReader`, `isOverdueLoan` (dùng `daysBetween` từ `src/dates.js`), `nextLoanCode`.
- Trong `src/commands/borrow.js`:
  - Lấy `bookInput = trimInput(args[0])`, `readerInput = trimInput(args[1])`, `currentDate = today()`.
  - Kiểm tra đúng thứ tự 1→6 theo `docs/contract.md`:
    1. `!bookInput || !readerInput` -> `{ code: 1, errors: ['Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>'] }`
    2. `!book` -> `{ code: 1, errors: [\`Không có sách ${bookInput}\`] }`
    3. `!reader` -> `{ code: 1, errors: [\`Không có bạn đọc ${readerInput}\`] }`
    4. `loans.some(l => l.reader === reader.code && isOverdueLoan(l, currentDate))` -> `{ code: 1, errors: [\`${reader.code} có sách quá hạn, cần trả trước khi mượn\`] }`
    5. `activeLoansByReader(loans, reader.code).length >= 3` -> `{ code: 1, errors: [\`${reader.code} đang mượn 3 cuốn, không mượn thêm được\`] }`
    6. `availableCopies(book, loans) <= 0` -> `{ code: 1, errors: [\`Sách ${book.code} đã hết bản\`] }`
  - Hợp lệ: tạo `newCode = nextLoanCode(loans)`, `dueDate = addDays(currentDate, 14)`, thêm bản ghi `{ code: newCode, book: book.code, reader: reader.code, borrow_date: currentDate, due_date: dueDate, return_date: null }`, gọi `writeData('loans', loans)`, trả `{ code: 0, lines: [\`Đã tạo phiếu ${newCode}: ${book.code} cho ${reader.code}, hạn trả ${formatDate(dueDate)}\`] }`.
- Trong `src/app.js`: nối `cmd === 'borrow'` gọi `borrowBook(args)`.

- [ ] **Step 4: Chạy test và kiểm tra lần lượt các tiêu chí 2–11 của spec**

Run: `node --test test/library.test.js`
Expected: PASS — toàn bộ các ca test trong `test/library.test.js` (bao gồm `books` và `borrow`) passed, 0 failed.

- Kiểm tra tiêu chí 2:
Run: `node scripts/try.js borrow s03 bd05`
Expected: `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027` và `mã thoát 0`

- Kiểm tra tiêu chí 3:
Run: `node scripts/try.js borrow S03 BD05 + books`
Expected: dòng 1 `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027` (`mã thoát 0`), trong kết quả `books` có `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 1/3` (`mã thoát 0`)

- Kiểm tra tiêu chí 4:
Run: `node scripts/try.js borrow S01`
Expected: `Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>` và `mã thoát 1`

- Kiểm tra tiêu chí 5:
Run: `node scripts/try.js borrow s99 BD01`
Expected: `Không có sách s99` và `mã thoát 1`

- Kiểm tra tiêu chí 6:
Run: `node scripts/try.js borrow S99 BD09`
Expected: `Không có sách S99` và `mã thoát 1`

- Kiểm tra tiêu chí 7:
Run: `node scripts/try.js borrow S01 bd09`
Expected: `Không có bạn đọc bd09` và `mã thoát 1`

- Kiểm tra tiêu chí 8:
Run: `node scripts/try.js borrow S02 BD04`
Expected: `BD04 có sách quá hạn, cần trả trước khi mượn` và `mã thoát 1`

- Kiểm tra tiêu chí 9:
Run: `node scripts/try.js borrow S03 BD03`
Expected: `BD03 đang mượn 3 cuốn, không mượn thêm được` và `mã thoát 1`

- Kiểm tra tiêu chí 10:
Run: `node scripts/try.js borrow S02 BD05`
Expected: `Sách S02 đã hết bản` và `mã thoát 1`

- Kiểm tra tiêu chí 11:
Run: `node scripts/try.js borrow S02 BD05 + books`
Expected: lệnh 1 in `Sách S02 đã hết bản` (`mã thoát 1`), lệnh 2 trong `books` vẫn là `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1` (`mã thoát 0`)

- [ ] **Step 5: Dừng để người dùng xem diff**

Chạy `git status` và `git diff` để người dùng kiểm tra thay đổi của Task 2. Không chạy `git add` hoặc `git commit`.

---

### Task 3: Lệnh `return <mã phiếu>`

**Files:**
- Create: `src/commands/return.js`
- Modify: `src/app.js`
- Modify: `test/library.test.js`

**Interfaces:**
- Consumes (từ Task 1): `trimInput(raw)`, `findByCode(items, rawCode)` trong `src/domain.js`; bộ điều phối `run(params)` trong `src/app.js`.
- Produces:
  - `src/commands/return.js`:
    - `returnBook(args)` -> `{ code: 0, lines: string[] } | { code: 1, errors: string[] }`
  - `src/app.js`:
    - `run(params)` điều phối lệnh `'return'` tới `returnBook(args)`.

- [ ] **Step 1: Viết test thất bại cho lệnh `return` trong `test/library.test.js`**

Thêm vào `test/library.test.js` các ca test:
- Trả đúng hạn với mã viết thường (`pm004`), trả đúng ngày hạn chót (`PM008` ngày `2026-12-18` không tính trễ), trả trễ hạn (`PM003` trễ 8 ngày).
- Trả `PM008` với `TODAY=2026-12-19` -> `Đã trả phiếu PM008: S01 của BD05 (trễ 1 ngày)`.
- Lỗi thiếu mã phiếu, tham số toàn khoảng trắng (`'   '`), không có phiếu (có khoảng trắng `'  pm999  '` in `Không có phiếu pm999`), phiếu đã trả (`PM001`).

- [ ] **Step 2: Chạy test để xác nhận các ca `return` đang fail**

Run: `node --test test/library.test.js`
Expected: FAIL — các ca `return` nhận `USAGE` với mã thoát `1` thay vì kết quả trả sách.

- [ ] **Step 3: Tạo `src/commands/return.js` và nối vào `src/app.js`**

- Trong `src/commands/return.js`:
  - Lấy `loanInput = trimInput(args[0])`. Nếu `!loanInput`, trả `{ code: 1, errors: ['Cách dùng: node src/app.js return <mã phiếu>'] }`.
  - Đọc `loans = readData('loans')`, tìm `loan = findByCode(loans, loanInput)`.
  - Nếu `!loan`, trả `{ code: 1, errors: [\`Không có phiếu ${loanInput}\`] }`.
  - Nếu `loan.return_date !== null`, trả `{ code: 1, errors: [\`Phiếu ${loan.code} đã trả ngày ${formatDate(loan.return_date)}\`] }`.
  - Ghi `currentDate = today()`, cập nhật `loan.return_date = currentDate`, gọi `writeData('loans', loans)`.
  - Tính `lateDays = daysBetween(loan.due_date, currentDate)`; nếu `lateDays > 0` in `` `Đã trả phiếu ${loan.code}: ${loan.book} của ${loan.reader} (trễ ${lateDays} ngày)` ``, ngược lại in `` `Đã trả phiếu ${loan.code}: ${loan.book} của ${loan.reader}` ``.
- Trong `src/app.js`: nối `cmd === 'return'` gọi `returnBook(args)`.

- [ ] **Step 4: Chạy test và kiểm tra lần lượt các tiêu chí 12–17 của spec**

Run: `node --test test/library.test.js`
Expected: PASS — toàn bộ các ca test trong `test/library.test.js` passed, 0 failed.

- Kiểm tra tiêu chí 12:
Run: `node scripts/try.js return pm004`
Expected: `Đã trả phiếu PM004: S03 của BD03` và `mã thoát 0`

- Kiểm tra tiêu chí 13:
Run: `node scripts/try.js return PM008`
Expected: `Đã trả phiếu PM008: S01 của BD05` và `mã thoát 0`

- Kiểm tra tiêu chí 14:
Run: `node scripts/try.js return PM003`
Expected: `Đã trả phiếu PM003: S04 của BD04 (trễ 8 ngày)` và `mã thoát 0`

- Kiểm tra tiêu chí 15:
Run: `node scripts/try.js return`
Expected: `Cách dùng: node src/app.js return <mã phiếu>` và `mã thoát 1`

- Kiểm tra tiêu chí 16:
Run: `node scripts/try.js return pm999`
Expected: `Không có phiếu pm999` và `mã thoát 1`

- Kiểm tra tiêu chí 17:
Run: `node scripts/try.js return PM001`
Expected: `Phiếu PM001 đã trả ngày 02/12/2026` và `mã thoát 1`

- [ ] **Step 5: Dừng để người dùng xem diff**

Chạy `git status` và `git diff` để người dùng kiểm tra thay đổi của Task 3. Không chạy `git add` hoặc `git commit`.

---

### Task 4: Lệnh `overdue` và khớp bộ test hợp đồng

**Files:**
- Create: `src/commands/overdue.js`
- Modify: `src/app.js`
- Modify: `test/library.test.js`

**Interfaces:**
- Consumes (từ Task 2): `isOverdueLoan(loan, currentDate)` trong `src/domain.js`; (từ Task 1 & 3): bộ điều phối `run(params)` trong `src/app.js` và `return` để kiểm tra chuỗi trả hết phiếu trễ.
- Produces:
  - `src/commands/overdue.js`:
    - `listOverdue()` -> `{ code: 0, lines: string[] }`
  - `src/app.js`:
    - `run(params)` điều phối lệnh `'overdue'` tới `listOverdue()`.

- [ ] **Step 1: Viết test thất bại cho lệnh `overdue` trong `test/library.test.js`**

Thêm vào `test/library.test.js`:
- Ca `overdue` mặc định ngày `2026-12-18` (trả `PM003` trước `PM009`).
- Ca `return PM003 + return PM009 + overdue` trả `['Không có phiếu quá hạn']`.
- Ca dữ liệu tổng hợp với 2 phiếu quá hạn có cùng `due_date`: `PM010` và `PM002` cùng hạn `2026-12-10` khi `TODAY=2026-12-18` -> `PM002` đứng trước `PM010` (tie-break theo mã phiếu).
- Ca `TODAY=2026-12-19` -> thêm `PM008 | S01 | BD05 | hạn 18/12/2026 | trễ 1 ngày` vào cuối danh sách quá hạn.

- [ ] **Step 2: Chạy test để xác nhận các ca `overdue` đang fail**

Run: `node --test test/library.test.js`
Expected: FAIL — các ca `overdue` nhận `USAGE` với mã thoát `1`.

- [ ] **Step 3: Tạo `src/commands/overdue.js` và nối vào `src/app.js`**

- Trong `src/commands/overdue.js`:
  - Lấy `currentDate = today()`, `loans = readData('loans')`.
  - Lọc `loans.filter(loan => isOverdueLoan(loan, currentDate))`.
  - Sắp xếp tăng dần theo `a.due_date.localeCompare(b.due_date) || a.code.localeCompare(b.code)`.
  - Nếu rỗng: trả `{ code: 0, lines: ['Không có phiếu quá hạn'] }`.
  - Ngược lại map mỗi phiếu thành `` `${loan.code} | ${loan.book} | ${loan.reader} | hạn ${formatDate(loan.due_date)} | trễ ${daysBetween(loan.due_date, currentDate)} ngày` `` và trả `{ code: 0, lines }`.
- Trong `src/app.js`: nối `cmd === 'overdue'` gọi `listOverdue()`.

- [ ] **Step 4: Chạy `test/library.test.js`, bộ test hợp đồng `test/contract.test.js` và kiểm tra tiêu chí 18–19 của spec**

Run: `node --test test/library.test.js`
Expected: PASS — toàn bộ các ca test trong `test/library.test.js` passed, 0 failed.

Run: `node --test test/contract.test.js`
Expected: PASS — 18/18 tests trong `test/contract.test.js` passed, 0 failed.

- Kiểm tra tiêu chí 18:
Run: `node scripts/try.js overdue`
Expected:
```text
PM003 | S04 | BD04 | hạn 10/12/2026 | trễ 8 ngày
PM009 | S07 | BD02 | hạn 15/12/2026 | trễ 3 ngày
mã thoát 0
```

- Kiểm tra tiêu chí 19:
Run: `node scripts/try.js return PM003 + return PM009 + overdue`
Expected: kết quả của `overdue` là `Không có phiếu quá hạn` và `mã thoát 0`

- [ ] **Step 5: Dừng để người dùng xem diff**

Chạy `git status` và `git diff` để người dùng kiểm tra thay đổi của Task 4. Không chạy `git add` hoặc `git commit`.

---

### Task 5: Lệnh `search <từ khóa>` và cập nhật khối `USAGE`

**Files:**
- Modify: `src/domain.js`
- Create: `src/commands/search.js`
- Modify: `src/app.js`
- Modify: `AGENTS.md`
- Modify: `test/library.test.js`

**Interfaces:**
- Consumes (từ Task 1): `formatBookLine(book, loans)` trong `src/domain.js`; bộ điều phối `run(params)` và mảng `USAGE` trong `src/app.js`.
- Produces:
  - `src/domain.js` (bổ sung):
    - `normalizeVietnamese(text)` -> `string` (chuẩn hóa NFD, xóa dấu `\u0300-\u036f`, đổi `đ`/`Đ` -> `d`, chuyển chữ thường, gộp khoảng trắng `\s+` -> `' '` và `trim()`)
  - `src/commands/search.js`:
    - `searchBooks(args)` -> `{ code: 0, lines: string[] } | { code: 1, errors: string[] }`
  - `src/app.js`:
    - `USAGE` có đủ 5 dòng lệnh (thêm dòng `  node src/app.js search <từ khóa>                tìm sách theo tên hoặc tác giả`).
    - `run(params)` điều phối lệnh `'search'` tới `searchBooks(args)`.

- [ ] **Step 1: Viết test thất bại cho `normalizeVietnamese`, lệnh `search` và khối `USAGE` 5 lệnh trong `test/library.test.js`**

Thêm vào `test/library.test.js`:
- `domain: normalizeVietnamese xử lý dấu tiếng Việt, Đ/đ, hoa thường và khoảng trắng thừa` (`'  ĐỖ   hoàng  Yến '` -> `'do hoang yen'`).
- Các ca CLI `search`:
  - `search du lieu` (nhiều từ không ngoặc kép, gồm sách còn 0 bản `S02` và `S04`).
  - `search Mạng` (có dấu và viết hoa -> `S03`).
  - `search do hoang yen` (tìm theo tác giả không dấu có `đ` -> `S05`).
  - `search "  ĐỖ   hoàng  "` (nhiều khoảng trắng thừa và `Đ` hoa -> `S05`).
  - `search python` (không có kết quả -> `Không tìm thấy sách cho "python"`, mã thoát `0`).
  - `search S01` (không tìm theo mã sách -> `Không tìm thấy sách cho "S01"`, mã thoát `0`).
  - `search` thiếu từ khóa và `search "   "` toàn khoảng trắng -> `Cách dùng: node src/app.js search <từ khóa>`, mã thoát `1`.
  - `delete-all` -> dòng đầu `Cách dùng:` và có chứa `search <từ khóa>`, mã thoát `1`.

- [ ] **Step 2: Chạy test để xác nhận các ca `search` và `USAGE` đang fail**

Run: `node --test test/library.test.js`
Expected: FAIL — `normalizeVietnamese is not a function` và các ca `search`/`USAGE` thiếu dòng `search <từ khóa>`.

- [ ] **Step 3: Bổ sung `normalizeVietnamese` vào `src/domain.js`, tạo `src/commands/search.js`, cập nhật `USAGE` và `run` trong `src/app.js`**

- Trong `src/domain.js`: thêm `normalizeVietnamese(text)` theo chuỗi chuẩn hóa: `String(text == null ? '' : text).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[đĐ]/g, 'd').toLowerCase().replace(/\s+/g, ' ').trim()`.
- Trong `src/commands/search.js`:
  - Ghép `rawKeyword = (args || []).join(' ').replace(/\s+/g, ' ').trim()`. Nếu `!rawKeyword`, trả `{ code: 1, errors: ['Cách dùng: node src/app.js search <từ khóa>'] }`.
  - Chuẩn hóa `query = normalizeVietnamese(rawKeyword)`.
  - Đọc `books = readData('books')`, `loans = readData('loans')`.
  - Lọc `books` theo thứ tự trong dữ liệu với điều kiện `normalizeVietnamese(book.name).includes(query) || normalizeVietnamese(book.author).includes(query)`.
  - Nếu rỗng: trả `{ code: 0, lines: [\`Không tìm thấy sách cho "${rawKeyword}"\`] }`.
  - Ngược lại map bằng `formatBookLine(book, loans)` và trả `{ code: 0, lines }`.
- Trong `src/app.js`: thêm dòng `search <từ khóa>` vào `USAGE` và nối `cmd === 'search'` gọi `searchBooks(args)`.
- Trong `AGENTS.md`: bổ sung ví dụ chạy lệnh mới `node scripts/try.js search du lieu` vào mục `## Lệnh`.

- [ ] **Step 4: Chạy toàn bộ bộ test (`npm test`) và kiểm tra lần lượt các tiêu chí 20–25 của spec**

Run: `npm test`
Expected: PASS — toàn bộ 18 test hợp đồng trong `test/contract.test.js` và toàn bộ test trong `test/library.test.js` passed, 0 failed.

- Kiểm tra tiêu chí 20:
Run: `node scripts/try.js search du lieu`
Expected:
```text
S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1
S04 | Cơ sở dữ liệu | Phạm Thị Lan | còn 1/2
mã thoát 0
```

- Kiểm tra tiêu chí 21:
Run: `node scripts/try.js search Mạng`
Expected: `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3` và `mã thoát 0`

- Kiểm tra tiêu chí 22:
Run: `node scripts/try.js search do hoang yen`
Expected: `S05 | Kỹ năng thuyết trình | Đỗ Hoàng Yến | còn 1/1` và `mã thoát 0`

- Kiểm tra tiêu chí 23:
Run: `node scripts/try.js search python`
Expected: `Không tìm thấy sách cho "python"` và `mã thoát 0`

- Kiểm tra tiêu chí 24:
Run: `node scripts/try.js search`
Expected: `Cách dùng: node src/app.js search <từ khóa>` và `mã thoát 1`

- Kiểm tra tiêu chí 25:
Run: `node scripts/try.js delete-all`
Expected: in ra khối `Cách dùng:` có đủ 5 dòng lệnh (bao gồm `node src/app.js search <từ khóa>`) và `mã thoát 1`

- [ ] **Step 5: Dừng để người dùng xem diff**

Chạy `git status` và `git diff` để người dùng kiểm tra toàn bộ thay đổi sau Task 5 (và xác nhận `data/`, `docs/contract.md`, `test/contract.test.js`, `scripts/try.js`, `package.json` không bị sửa). Không chạy `git add` hoặc `git commit`.
