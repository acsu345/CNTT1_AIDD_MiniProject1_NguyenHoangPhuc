# Nhật ký Mini project 1

Đề đã chọn (`library`, `expenses` hoặc `room-booking`): `library`
Bản Antigravity: Antigravity IDE (phần thực hiện qua agent trong phiên làm việc ngày 17/12/2026)
Mô hình agent đã dùng: Gemini 4 Hydrogen (High)
Preset quyền (Settings > General > Global Permissions > Permission preset): Request Review
Hết hạn mức (nếu có, ghi từ lượt nào, phần nào tự làm): hết hạn mức sau lượt 11 (subagent Task 4 dừng với lỗi `429 RESOURCE_EXHAUSTED` sau khi viết mã và test Task 4); phần kiểm thử còn lại của Task 4 tự chạy và Task 5 `Tự làm` theo plan.

## 1. Nhật ký làm việc với agent (AI-2)

Mỗi lượt gửi cho agent một dòng, đánh số 1, 2, 3... theo thứ tự gửi. Cột Bước ghi `Brainstorm`, `Plan` hoặc `Task k` (ví dụ `Task 3`). Lượt Brainstorm là các lượt hỏi đáp tới khi agent ghi spec; lượt Plan và lượt đầu của mỗi task gửi ở một hội thoại mới. Cột "Agent đáp" tóm tắt câu agent hỏi (giữ dấu ?), điều agent đề xuất, hoặc việc agent đã làm (tệp nào, lệnh nào, kết quả agent báo). Cột "Quyết định chốt" ghi điều đã chốt sau lượt đó (để trống nếu chưa chốt gì).

| Lượt | Bước | Mình gửi gì (tóm tắt) | Agent đáp: hỏi gì, đề xuất gì, làm gì | Quyết định chốt |
|---|---|---|---|---|
| 1 | Brainstorm | Gửi nguyên văn lời giao mở hỏi đáp đề `library`. | Đọc repo và hỏi Câu 1: dữ liệu sách chỉ có `name`, `author`, tìm từ khóa ở trường nào (khuyên Phương án A: tên sách hoặc tác giả)? | Chưa chốt |
| 2 | Brainstorm | Chọn Phương án A: giữ `books.json`, tìm theo tên sách và tác giả, hỗ trợ chữ thường và không dấu. | Hỏi Câu 2: chọn tên lệnh mới và cách nhập từ khóa (khuyên Phương án A: `search <từ khóa>`, ghép mọi từ sau `search` thành cụm)? | Tìm theo `name` + `author`, không phân biệt hoa thường và dấu |
| 3 | Brainstorm | Chọn Phương án A: dùng `search <từ khóa>`, ghép các từ sau `search` thành cụm tìm kiếm. | Hỏi Câu 3: khi không khớp hoặc thiếu từ khóa thì in gì và mã thoát nào (khuyên Phương án A: không khớp in `Không tìm thấy sách cho "<từ khóa>"` mã 0; thiếu từ khóa in `Cách dùng:` mã 1)? | Lệnh `search <từ khóa>`, ghép từ không cần ngoặc kép |
| 4 | Brainstorm | Chọn Phương án A: định dạng giống `books` (có `còn <còn>/<tổng>`), không phân trang; không khớp mã 0, thiếu từ khóa mã 1. | Hỏi Câu 4: có thêm lệnh nào khác ngoài `search` không (khuyên Phương án A: chỉ thêm 1 lệnh `search`, tổng 5 lệnh)? | Giữ định dạng `books`, mã thoát 0 khi rỗng và 1 khi thiếu từ khóa |
| 5 | Brainstorm | Chọn Phương án A: chỉ thêm 1 lệnh `search`, chưa cần thêm/sửa sách hay bạn đọc. | Đề xuất 3 cách làm (chọn Cách 1: tách module gọn trong `src/`), trình bày lại toàn bộ thiết kế 5 lệnh và hỏi "Điều gì sai hoặc còn thiếu?". | Chỉ thêm 1 lệnh mới `search`; giữ tổng 5 lệnh |
| 6 | Brainstorm | Chọn Cách 1 và xác nhận thiết kế đúng, yêu cầu ghi spec vào `docs/specs/library.md` rồi dừng. | Tạo `docs/specs/library.md` với User story, 22 tiêu chí chấp nhận, Ngoài phạm vi; `git status --short` chỉ có tệp spec mới. | Chốt Cách 1 (tách module) và ghi xong bản nháp spec |
| 7 | Plan | Gửi nguyên văn lời giao lập plan cho `docs/specs/library.md`. | Đọc spec, hợp đồng, `AGENTS.md` và ghi `docs/plans/library.md` gồm 5 task (`Task 1` đến `Task 5`), có `Files`, `Interfaces`, `Run`/`Expected`, dừng cuối mỗi task. | Chốt kế hoạch 5 task trong `docs/plans/library.md` |
| 8 | Task 1 | Gửi câu giao cố định làm Task 1 trong `docs/plans/library.md`. | Tạo `src/domain.js`, `src/commands/books.js`, `test/library.test.js`, sửa `src/app.js`; chạy `node --test test/library.test.js` (3/3 pass) và `node scripts/try.js books` (8 dòng, mã thoát 0). | Hoàn thành mã Task 1, chờ kiểm diff và commit |
| 9 | Task 2 | Gửi câu giao cố định làm Task 2 trong `docs/plans/library.md`. | Bổ sung `src/domain.js`, tạo `src/commands/borrow.js`, sửa `src/app.js` và `test/library.test.js`; chạy `node --test test/library.test.js` (9/9 pass) và 10 lệnh `try.js borrow`. | Hoàn thành mã Task 2, chờ kiểm diff và commit |
| 10 | Task 3 | Gửi câu giao cố định làm Task 3 trong `docs/plans/library.md`. | Tạo `src/commands/return.js`, sửa `src/app.js` và `test/library.test.js`; chạy `node --test test/library.test.js` (11/11 pass) và 6 lệnh `try.js return`. | Hoàn thành mã Task 3, chờ kiểm diff và commit |
| 11 | Task 4 | Gửi câu giao cố định làm Task 4 trong `docs/plans/library.md`. | Tạo `src/commands/overdue.js`, sửa `src/app.js` và `test/library.test.js`; sau khi viết xong mã và test thì gặp lỗi hết hạn mức `429 RESOURCE_EXHAUSTED` trước khi chạy `contract.test.js`. | Chuyển sang tự chạy kiểm chứng Task 4 và tự làm Task 5 |

## 2. Duyệt spec và plan (AI-0)

Mỗi chỗ đã đọc kỹ khi duyệt là một dòng: chỗ giữ nguyên vì đúng, chỗ tự sửa hoặc thêm. Cột Tài liệu ghi `Spec` hoặc `Plan`. Quyết định ghi `Giữ`, `Sửa` hoặc `Loại bỏ`. Lý do dẫn hợp đồng, dữ liệu hoặc lệnh đã chạy.

| STT | Tài liệu | Chỗ | Quyết định | Lý do |
|---|---|---|---|---|
| 1 | Spec | Dòng đầu, khuôn `mã thoát` và mục `## User story` | Sửa | Cập nhật `Người duyệt: Nguyễn Hoàng Phúc · Trạng thái: đã duyệt` theo mục 3.5, bỏ dấu `` ` `` quanh số mã thoát (`mã thoát 0` / `mã thoát 1`) đúng khuôn tự kiểm, và giữ 2 câu User story đúng mẫu `"Là ..., mình muốn ..., để ..."`. |
| 2 | Spec | Tiêu chí 5, 6, 7, 8, 16 (thứ tự kiểm lỗi `borrow`, mã viết thường của `borrow`/`return`) | Sửa | Bổ sung kiểm chứng cụ thể theo `docs/contract.md`: `borrow s99 BD01` giữ nguyên chữ thường `s99`, `borrow S99 BD09` kiểm sách trước bạn đọc, `borrow S02 BD04` kiểm quá hạn trước hết bản, `return pm004` và `return pm999`. |
| 3 | Spec | Tiêu chí 12, 13 (phiếu `PM008` đến hạn đúng `18/12/2026`) | Sửa | Đối chiếu `data/loans.json` thấy `PM008` có `due_date: "2026-12-18"`, nên tách riêng tiêu chí 13 kiểm tra `node scripts/try.js return PM008` không bị tính trễ hạn (mã thoát 0). |
| 4 | Spec | Tiêu chí 1–4, 9–11, 14–15, 17–25 và `## Ngoài phạm vi` | Giữ | Đối chiếu `docs/contract.md` và `books.json` thấy khớp từng chữ câu in ra, mã thoát, lệnh `search` khớp tin nhắn chị Ngọc (`còn <còn>/<tổng>`, hỗ trợ không dấu/chữ `đ`), và 6 dòng Ngoài phạm vi chặn agent làm thừa. |
| 5 | Plan | Task 1–4 (`**Spec:**`, `Files`, `Interfaces`, `Run`/`Expected`) | Giữ | Dòng `**Spec:**` trỏ đúng `docs/specs/library.md`, phụ thuộc tuyến tính (`domain.js` → `books` → `borrow` → `return` → `overdue`), mỗi tiêu chí 1–19 đều có `Run:` và `Expected:` cụ thể, không có bước commit hay sửa `data/`. |
| 6 | Plan | Task 5 (tên task, chuẩn hóa khoảng trắng từ khóa `search` và cập nhật `AGENTS.md`) | Sửa | Đổi tên Task 5 thành `Lệnh \`search <từ khóa>\` và cập nhật khối \`USAGE\`` (tránh tên mơ hồ), sửa `rawKeyword` thành `.replace(/\s+/g, ' ').trim()` để không dính khoảng trắng thừa, và bổ sung bước cập nhật lệnh `search` vào `AGENTS.md`. |

## 3. Kiểm từng task (AI-0)

Mỗi task của plan một dòng, ghi sau khi đã tự chạy lệnh kiểm và đọc diff, trước khi commit task đó. Cột Commit ghi 7 ký tự đầu mã commit `Task k` (`git log --oneline`). Cột Ai làm ghi `Agent` hoặc `Tự làm` (khi hết hạn mức). Cột Lệnh kiểm ghi lệnh đã chạy trong dấu `` ` ``. Quyết định ghi `Giữ` (nhận bản agent), `Sửa` (sửa tay hoặc gửi một lượt `Còn lỗi:`) hoặc `Loại bỏ` (bỏ phần agent làm thừa hoặc sai). Ghi chú nói đã sửa gì, bỏ gì, vì sao.

| Task | Commit | Ai làm | Lệnh kiểm đã chạy | Kết quả | Quyết định | Ghi chú |
|---|---|---|---|---|---|---|
| Task 1 | `17fb70f` | Agent | `node --test test/library.test.js`, `node scripts/try.js books` | 3/3 test pass; in đủ 8 dòng `S01`..`S08` đúng `books.json`, mã thoát `0` | Giữ | Đã đọc `git diff` và 3 tệp mới (`src/domain.js`, `src/commands/books.js`, `test/library.test.js`): dùng `readData`, không đụng `data/`, nhận nguyên bản. |
| Task 2 | `5b18abb` | Agent | `node --test test/library.test.js`, `node scripts/try.js borrow S03 BD05 + books`, `node scripts/try.js borrow S02 BD04` | 9/9 test pass; `PM010` giảm `S03` còn `1/3`, `BD04` báo quá hạn trước hết bản, dữ liệu `data/` giữ nguyên | Giữ | Đã đọc `git diff` `src/domain.js`, `src/commands/borrow.js`, `src/app.js`: đúng thứ tự 6 lỗi của hợp đồng, `TODAY` và `APP_DATA` hoạt động đúng, không thừa tệp. |
| Task 3 | `d9ef39a` | Agent | `node --test test/library.test.js`, `node scripts/try.js return pm004`, `node scripts/try.js return PM008`, `node scripts/try.js return PM003` | 11/11 test pass; `pm004` và `PM008` trả đúng hạn (không trễ), `PM003` trễ 8 ngày, các ca lỗi mã thoát `1` | Giữ | Đã đọc `git diff` và `src/commands/return.js`: kiểm 3 lỗi đúng thứ tự hợp đồng, tính ngày trễ bằng `daysBetween`, chỉ stage `src/` và `test/library.test.js`. |
| Task 4 | `2422f1f` | Agent | `node --test test/library.test.js`, `node --test test/contract.test.js`, `node scripts/try.js overdue`, `node scripts/try.js return PM003 + return PM009 + overdue` | 15/15 `library.test.js` pass; 18/18 `contract.test.js` pass; `PM003` trước `PM009`, trả hết in `Không có phiếu quá hạn` | Giữ | Agent dừng vì lỗi `429` trước khi chạy xong phần kiểm, mình tự đọc diff `src/commands/overdue.js` và `src/app.js`, chạy đủ bộ test hợp đồng và các lệnh `try.js` thấy đạt toàn bộ nên giữ. |
| Task 5 | `6b313ef` | Tự làm | `npm test`, `node scripts/try.js search du lieu`, `node scripts/try.js search do hoang yen`, `node scripts/try.js search python`, `node scripts/try.js search`, `node scripts/try.js delete-all` | 36/36 test pass (18 hợp đồng + 18 mở rộng); `search` khớp không dấu + `đ`, không khớp trả mã `0`, thiếu từ khóa trả mã `1`, `USAGE` đủ 5 lệnh | Giữ | Tự làm theo đúng TDD trong plan do đã hết hạn mức: chạy đỏ 3 test mới trước khi viết `normalizeVietnamese` và `src/commands/search.js`, cập nhật `AGENTS.md`, chạy xanh toàn bộ 36 ca. |

## 4. Yêu cầu đã gửi

Chép nguyên văn từng lượt đã gửi, mỗi lượt một mục `### Lượt n`.

### Lượt 1

```text
Mình muốn hỏi đáp trước khi làm, chưa viết code. Repo đã có hợp đồng 4 lệnh trong docs/contract.md (giữ nguyên, không đổi) và file quy ước AGENTS.md. Yêu cầu của chị Ngọc: "Thư viện câu lạc bộ đang ghi mượn trả bằng sổ tay, cuối tuần chị dò sổ mới biết ai giữ sách quá hạn. Em làm giúp chị chương trình mượn, trả sách theo quy định của câu lạc bộ. À, các bạn hay nhắn hỏi thư viện có sách về chủ đề này chủ đề kia không, chị toàn phải mở sổ dò từng dòng."
Hãy đọc dự án rồi hỏi mình từng câu một về phần chưa rõ, mỗi câu kèm vài phương án và phương án bạn khuyên. Dừng lại chờ mình trả lời; mình trả lời ngắn.
Khi đã đủ, nêu các cách làm kèm đề xuất để mình chọn, rồi trình bày lại thiết kế; cuối phần trình bày hỏi "Điều gì sai hoặc còn thiếu?".
Chỉ khi mình xác nhận mới ghi spec vào docs/specs/library.md. Dưới tiêu đề ghi một dòng "Người duyệt: (chờ) · Trạng thái: chờ duyệt". Ba mục: User story ("Là ..., mình muốn ..., để ..."); Tiêu chí chấp nhận (đánh số; mỗi tiêu chí ghi lệnh node scripts/try.js trong dấu backtick → kết quả in ra đúng từng chữ trong dấu backtick → mã thoát; có cả trường hợp lỗi); Ngoài phạm vi.
Không sửa tệp nào khác, không commit. Ghi spec xong thì dừng, chưa lập plan.
```

### Lượt 2

Chọn phương án A: giữ nguyên `data/books.json`, tìm theo cả tên sách và tên tác giả (ví dụ hỏi "mạng" hoặc "Hùng"). Cần hỗ trợ gõ chữ thường và không dấu tiếng Việt.

### Lượt 3

Chọn phương án A: dùng lệnh `search <từ khóa>` và ghép các từ sau `search` (bỏ khoảng trắng thừa) thành cụm tìm kiếm để gõ một chữ hay nhiều chữ đều không cần ngoặc kép.

### Lượt 4

Chọn phương án A: in định dạng giống `books` (có `còn <còn>/<tổng>`) theo thứ tự `books.json`, không phân trang. Không khớp in `Không tìm thấy sách cho "<từ khóa>"` (mã 0), thiếu từ khóa in `Cách dùng: node src/app.js search <từ khóa>` (mã 1).

### Lượt 5

Chọn phương án A: chỉ thêm 1 lệnh mới là `search <từ khóa>` (tổng 5 lệnh). Lệnh thêm/sửa sách hay bạn đọc chưa cần vì chị Ngọc tự sửa tệp.

### Lượt 6

Chọn Cách 1. Thiết kế đúng rồi, không thiếu gì. Hãy ghi spec vào `docs/specs/library.md` theo đúng khuôn đã dặn ở lượt 1 rồi dừng.

### Lượt 7

```text
Lập plan cho spec đã duyệt docs/specs/library.md (mình đã sửa trực tiếp trong tệp và đã commit). Đọc lại spec, docs/contract.md và AGENTS.md rồi lưu plan vào docs/plans/library.md.
Đầu plan ghi một dòng **Spec:** `docs/specs/library.md`. Chia thành các task nhỏ, mỗi task có tiêu đề "### Task N: tên", mục **Files:** (Create hoặc Modify từng tệp), mục **Interfaces:** (Consumes chỉ nhắc task đứng trước; Produces), rồi các bước. Task nào cũng có dòng Run: với lệnh trong dấu backtick và dòng Expected: với kết quả cụ thể; không viết "chạy ổn", "đảm bảo...". Mỗi tiêu chí của spec phải có lệnh kiểm ở một task nào đó. Bước cuối của mỗi task là dừng để mình đọc diff, không có bước commit.
Không viết mã, không sửa tệp nào khác, không commit. Viết plan xong thì dừng, chưa làm theo plan.
```

### Lượt 8

Làm Task 1 trong plan docs/plans/library.md. Chỉ làm đúng task này, chạy các lệnh kiểm (Run) của task và báo kết quả. Không sửa data/, không commit.

### Lượt 9

Làm Task 2 trong plan docs/plans/library.md. Chỉ làm đúng task này, chạy các lệnh kiểm (Run) của task và báo kết quả. Không sửa data/, không commit.

### Lượt 10

Làm Task 3 trong plan docs/plans/library.md. Chỉ làm đúng task này, chạy các lệnh kiểm (Run) của task và báo kết quả. Không sửa data/, không commit.

### Lượt 11

Làm Task 4 trong plan docs/plans/library.md. Chỉ làm đúng task này, chạy các lệnh kiểm (Run) của task và báo kết quả. Không sửa data/, không commit.
