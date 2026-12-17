const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const {
  trimInput,
  findByCode,
  availableCopies,
  formatBookLine,
  activeLoansByReader,
  isOverdueLoan,
  nextLoanCode,
  normalizeVietnamese,
} = require('../src/domain');

const ROOT = path.join(__dirname, '..');
const APP = path.join(ROOT, 'src', 'app.js');

function readSampleData(name) {
  return JSON.parse(fs.readFileSync(path.join(ROOT, 'data', name + '.json'), 'utf8'));
}

function splitLines(text) {
  const result = String(text || '').replace(/\r\n/g, '\n').split('\n').map(line => line.trimEnd());
  while (result.length && result[result.length - 1] === '') result.pop();
  return result;
}

function runWithClone(commandList, today = '2026-12-18') {
  const clone = fs.mkdtempSync(path.join(os.tmpdir(), 'library-test-'));
  fs.cpSync(path.join(ROOT, 'data'), clone, { recursive: true });
  const env = { ...process.env, APP_DATA: clone, TODAY: today };
  try {
    let last;
    for (const command of commandList) {
      last = spawnSync(process.execPath, [APP, ...command], { encoding: 'utf8', env, timeout: 20000 });
    }
    return { code: last.status, output: splitLines(last.stdout), errors: splitLines(last.stderr) };
  } finally {
    fs.rmSync(clone, { recursive: true, force: true });
  }
}

test('domain: trimInput và findByCode không phân biệt hoa thường, bỏ khoảng trắng hai đầu', () => {
  const books = readSampleData('books');
  assert.strictEqual(trimInput('  s03  '), 's03');
  assert.strictEqual(trimInput(undefined), '');
  assert.strictEqual(trimInput(null), '');
  assert.strictEqual(trimInput('   '), '');

  const found = findByCode(books, '  s03  ');
  assert.ok(found);
  assert.strictEqual(found.code, 'S03');
  assert.strictEqual(findByCode(books, 's99'), undefined);
  assert.strictEqual(findByCode(books, '   '), undefined);
});

test('domain: availableCopies và formatBookLine tính đúng số bản còn', () => {
  const books = readSampleData('books');
  const loans = readSampleData('loans');

  assert.strictEqual(availableCopies(books[0], loans), 1);
  assert.strictEqual(availableCopies(books[1], loans), 0);
  assert.strictEqual(availableCopies(books[2], loans), 2);

  assert.strictEqual(
    formatBookLine(books[0], loans),
    'S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2'
  );
  assert.strictEqual(
    formatBookLine(books[1], loans),
    'S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1'
  );
  assert.strictEqual(
    formatBookLine(books[2], loans),
    'S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3'
  );
});

test('cli books: trả về đủ 8 dòng sách theo thứ tự dữ liệu, mã thoát 0', () => {
  const result = runWithClone([['books']]);
  assert.strictEqual(result.code, 0);
  assert.deepStrictEqual(result.errors, []);
  assert.deepStrictEqual(result.output, [
    'S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2',
    'S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1',
    'S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3',
    'S04 | Cơ sở dữ liệu | Phạm Thị Lan | còn 1/2',
    'S05 | Kỹ năng thuyết trình | Đỗ Hoàng Yến | còn 1/1',
    'S06 | Git cho người mới | Vũ Đức Anh | còn 1/2',
    'S07 | Thiết kế giao diện web | Hoàng Mai Phương | còn 0/1',
    'S08 | Toán rời rạc | Bùi Thanh Tâm | còn 1/2',
  ]);
});

test('domain: activeLoansByReader, isOverdueLoan và nextLoanCode', () => {
  const loans = readSampleData('loans');

  assert.deepStrictEqual(
    activeLoansByReader(loans, 'BD03').map(l => l.code),
    ['PM004', 'PM005', 'PM006']
  );
  assert.deepStrictEqual(
    activeLoansByReader(loans, 'BD01').map(l => l.code),
    ['PM002']
  );

  const pm001 = loans.find(l => l.code === 'PM001');
  const pm003 = loans.find(l => l.code === 'PM003');
  const pm008 = loans.find(l => l.code === 'PM008');

  assert.strictEqual(isOverdueLoan(pm003, '2026-12-18'), true);
  assert.strictEqual(isOverdueLoan(pm008, '2026-12-18'), false);
  assert.strictEqual(isOverdueLoan(pm008, '2026-12-19'), true);
  assert.strictEqual(isOverdueLoan(pm001, '2026-12-18'), false);

  assert.strictEqual(nextLoanCode(loans), 'PM010');
  assert.strictEqual(nextLoanCode([]), 'PM001');
});

test('cli borrow: tạo phiếu mới với mã viết thường và khoảng trắng hai đầu', () => {
  const result = runWithClone([['borrow', '  s03  ', '  bd05  ']]);
  assert.strictEqual(result.code, 0);
  assert.deepStrictEqual(result.errors, []);
  assert.deepStrictEqual(result.output, ['Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027']);
});

test('cli borrow: nối chuỗi borrow S03 BD05 + books cập nhật số bản còn', () => {
  const result = runWithClone([
    ['borrow', 'S03', 'BD05'],
    ['books'],
  ]);
  assert.strictEqual(result.code, 0);
  assert.deepStrictEqual(result.errors, []);
  assert.ok(result.output.includes('S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 1/3'));
});

test('cli borrow: thiếu tham số hoặc tham số toàn khoảng trắng trả về cách dùng', () => {
  for (const cmd of [
    ['borrow'],
    ['borrow', 'S01'],
    ['borrow', '   ', 'BD01'],
    ['borrow', 'S01', '   '],
  ]) {
    const result = runWithClone([cmd]);
    assert.strictEqual(result.code, 1);
    assert.deepStrictEqual(result.output, []);
    assert.deepStrictEqual(result.errors, ['Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>']);
  }
});

test('cli borrow: kiểm tra đúng thứ tự lỗi và không đổi dữ liệu khi lỗi', () => {
  const notFoundBook = runWithClone([['borrow', '  s99  ', 'BD01']]);
  assert.strictEqual(notFoundBook.code, 1);
  assert.deepStrictEqual(notFoundBook.output, []);
  assert.deepStrictEqual(notFoundBook.errors, ['Không có sách s99']);

  const bookBeforeReader = runWithClone([['borrow', 'S99', 'BD09']]);
  assert.strictEqual(bookBeforeReader.code, 1);
  assert.deepStrictEqual(bookBeforeReader.errors, ['Không có sách S99']);

  const notFoundReader = runWithClone([['borrow', 'S01', 'bd09']]);
  assert.strictEqual(notFoundReader.code, 1);
  assert.deepStrictEqual(notFoundReader.errors, ['Không có bạn đọc bd09']);

  const overdueBeforeOutOfStock = runWithClone([['borrow', 'S02', 'BD04']]);
  assert.strictEqual(overdueBeforeOutOfStock.code, 1);
  assert.deepStrictEqual(overdueBeforeOutOfStock.errors, ['BD04 có sách quá hạn, cần trả trước khi mượn']);

  const maxLoans = runWithClone([['borrow', 'S03', 'BD03']]);
  assert.strictEqual(maxLoans.code, 1);
  assert.deepStrictEqual(maxLoans.errors, ['BD03 đang mượn 3 cuốn, không mượn thêm được']);

  const outOfStock = runWithClone([['borrow', 'S02', 'BD05']]);
  assert.strictEqual(outOfStock.code, 1);
  assert.deepStrictEqual(outOfStock.errors, ['Sách S02 đã hết bản']);

  const afterErrorBooks = runWithClone([
    ['borrow', 'S02', 'BD05'],
    ['books'],
  ]);
  assert.strictEqual(afterErrorBooks.code, 0);
  assert.ok(afterErrorBooks.output.includes('S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1'));
});

test('cli borrow: TODAY=2026-12-19 khiến BD05 bị chặn mượn vì PM008 quá hạn', () => {
  const result = runWithClone([['borrow', 'S03', 'BD05']], '2026-12-19');
  assert.strictEqual(result.code, 1);
  assert.deepStrictEqual(result.output, []);
  assert.deepStrictEqual(result.errors, ['BD05 có sách quá hạn, cần trả trước khi mượn']);
});

test('cli return: trả đúng hạn, đúng ngày hạn chót và trễ hạn', () => {
  const onTime = runWithClone([['return', '  pm004  ']]);
  assert.strictEqual(onTime.code, 0);
  assert.deepStrictEqual(onTime.errors, []);
  assert.deepStrictEqual(onTime.output, ['Đã trả phiếu PM004: S03 của BD03']);

  const dueToday = runWithClone([['return', 'PM008']], '2026-12-18');
  assert.strictEqual(dueToday.code, 0);
  assert.deepStrictEqual(dueToday.errors, []);
  assert.deepStrictEqual(dueToday.output, ['Đã trả phiếu PM008: S01 của BD05']);

  const late = runWithClone([['return', 'PM003']]);
  assert.strictEqual(late.code, 0);
  assert.deepStrictEqual(late.errors, []);
  assert.deepStrictEqual(late.output, ['Đã trả phiếu PM003: S04 của BD04 (trễ 8 ngày)']);

  const lateNextDay = runWithClone([['return', 'PM008']], '2026-12-19');
  assert.strictEqual(lateNextDay.code, 0);
  assert.deepStrictEqual(lateNextDay.errors, []);
  assert.deepStrictEqual(lateNextDay.output, ['Đã trả phiếu PM008: S01 của BD05 (trễ 1 ngày)']);

  const afterReturnBooks = runWithClone([
    ['return', 'PM004'],
    ['books'],
  ]);
  assert.strictEqual(afterReturnBooks.code, 0);
  assert.ok(afterReturnBooks.output.includes('S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 3/3'));
});

test('cli return: xử lý lỗi thiếu mã, toàn khoảng trắng, không có phiếu, phiếu đã trả', () => {
  for (const cmd of [['return'], ['return', '   ']]) {
    const missing = runWithClone([cmd]);
    assert.strictEqual(missing.code, 1);
    assert.deepStrictEqual(missing.output, []);
    assert.deepStrictEqual(missing.errors, ['Cách dùng: node src/app.js return <mã phiếu>']);
  }

  const notFound = runWithClone([['return', '  pm999  ']]);
  assert.strictEqual(notFound.code, 1);
  assert.deepStrictEqual(notFound.output, []);
  assert.deepStrictEqual(notFound.errors, ['Không có phiếu pm999']);

  const alreadyReturned = runWithClone([['return', 'PM001']]);
  assert.strictEqual(alreadyReturned.code, 1);
  assert.deepStrictEqual(alreadyReturned.output, []);
  assert.deepStrictEqual(alreadyReturned.errors, ['Phiếu PM001 đã trả ngày 02/12/2026']);
});

test('cli overdue: mặc định ngày 2026-12-18 trả về PM003 trước PM009', () => {
  const result = runWithClone([['overdue']]);
  assert.strictEqual(result.code, 0);
  assert.deepStrictEqual(result.errors, []);
  assert.deepStrictEqual(result.output, [
    'PM003 | S04 | BD04 | hạn 10/12/2026 | trễ 8 ngày',
    'PM009 | S07 | BD02 | hạn 15/12/2026 | trễ 3 ngày',
  ]);
});

test('cli overdue: sau khi trả hết phiếu trễ thì in Không có phiếu quá hạn', () => {
  const result = runWithClone([
    ['return', 'PM003'],
    ['return', 'PM009'],
    ['overdue'],
  ]);
  assert.strictEqual(result.code, 0);
  assert.deepStrictEqual(result.errors, []);
  assert.deepStrictEqual(result.output, ['Không có phiếu quá hạn']);
});

test('cli overdue: cùng hạn trả thì sắp xếp theo mã phiếu tăng dần', () => {
  const clone = fs.mkdtempSync(path.join(os.tmpdir(), 'library-overdue-tie-'));
  fs.cpSync(path.join(ROOT, 'data'), clone, { recursive: true });
  const syntheticLoans = [
    { code: 'PM010', book: 'S03', reader: 'BD05', borrow_date: '2026-11-26', due_date: '2026-12-10', return_date: null },
    { code: 'PM002', book: 'S02', reader: 'BD01', borrow_date: '2026-11-26', due_date: '2026-12-10', return_date: null },
  ];
  fs.writeFileSync(path.join(clone, 'loans.json'), JSON.stringify(syntheticLoans, null, 2) + '\n');
  const env = { ...process.env, APP_DATA: clone, TODAY: '2026-12-18' };
  try {
    const res = spawnSync(process.execPath, [APP, 'overdue'], { encoding: 'utf8', env, timeout: 20000 });
    assert.strictEqual(res.status, 0);
    assert.deepStrictEqual(splitLines(res.stderr), []);
    assert.deepStrictEqual(splitLines(res.stdout), [
      'PM002 | S02 | BD01 | hạn 10/12/2026 | trễ 8 ngày',
      'PM010 | S03 | BD05 | hạn 10/12/2026 | trễ 8 ngày',
    ]);
  } finally {
    fs.rmSync(clone, { recursive: true, force: true });
  }
});

test('cli overdue: TODAY=2026-12-19 thêm PM008 trễ 1 ngày vào cuối danh sách', () => {
  const result = runWithClone([['overdue']], '2026-12-19');
  assert.strictEqual(result.code, 0);
  assert.deepStrictEqual(result.errors, []);
  assert.deepStrictEqual(result.output, [
    'PM003 | S04 | BD04 | hạn 10/12/2026 | trễ 9 ngày',
    'PM009 | S07 | BD02 | hạn 15/12/2026 | trễ 4 ngày',
    'PM008 | S01 | BD05 | hạn 18/12/2026 | trễ 1 ngày',
  ]);
});

test('domain: normalizeVietnamese xử lý dấu tiếng Việt, Đ/đ, hoa thường và khoảng trắng thừa', () => {
  assert.strictEqual(normalizeVietnamese('  ĐỖ   hoàng  Yến '), 'do hoang yen');
  assert.strictEqual(normalizeVietnamese('Cơ sở dữ liệu'), 'co so du lieu');
  assert.strictEqual(normalizeVietnamese('   '), '');
});

test('cli search: tìm theo tên sách và tác giả, không dấu, hoa thường và khoảng trắng thừa', () => {
  const multiWord = runWithClone([['search', 'du', 'lieu']]);
  assert.strictEqual(multiWord.code, 0);
  assert.deepStrictEqual(multiWord.errors, []);
  assert.deepStrictEqual(multiWord.output, [
    'S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1',
    'S04 | Cơ sở dữ liệu | Phạm Thị Lan | còn 1/2',
  ]);

  const accented = runWithClone([['search', 'Mạng']]);
  assert.strictEqual(accented.code, 0);
  assert.deepStrictEqual(accented.output, [
    'S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3',
  ]);

  const author = runWithClone([['search', 'do', 'hoang', 'yen']]);
  assert.strictEqual(author.code, 0);
  assert.deepStrictEqual(author.output, [
    'S05 | Kỹ năng thuyết trình | Đỗ Hoàng Yến | còn 1/1',
  ]);

  const extraSpaces = runWithClone([['search', '  ĐỖ   hoàng  ']]);
  assert.strictEqual(extraSpaces.code, 0);
  assert.deepStrictEqual(extraSpaces.output, [
    'S05 | Kỹ năng thuyết trình | Đỗ Hoàng Yến | còn 1/1',
  ]);
});

test('cli search: không khớp, không tìm theo mã sách, thiếu từ khóa và USAGE 5 lệnh', () => {
  const notFound = runWithClone([['search', 'python']]);
  assert.strictEqual(notFound.code, 0);
  assert.deepStrictEqual(notFound.errors, []);
  assert.deepStrictEqual(notFound.output, ['Không tìm thấy sách cho "python"']);

  const byCode = runWithClone([['search', 'S01']]);
  assert.strictEqual(byCode.code, 0);
  assert.deepStrictEqual(byCode.output, ['Không tìm thấy sách cho "S01"']);

  for (const cmd of [['search'], ['search', '   ']]) {
    const missing = runWithClone([cmd]);
    assert.strictEqual(missing.code, 1);
    assert.deepStrictEqual(missing.output, []);
    assert.deepStrictEqual(missing.errors, ['Cách dùng: node src/app.js search <từ khóa>']);
  }

  const unknown = runWithClone([['delete-all']]);
  assert.strictEqual(unknown.code, 1);
  assert.strictEqual(unknown.errors[0], 'Cách dùng:');
  assert.ok(unknown.errors.some(line => line.includes('search <từ khóa>')));
});
