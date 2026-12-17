const { readData, writeData } = require('../store');
const { today, addDays, formatDate } = require('../dates');
const {
  trimInput,
  findByCode,
  availableCopies,
  activeLoansByReader,
  isOverdueLoan,
  nextLoanCode,
} = require('../domain');

const BORROW_USAGE = 'Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>';

function borrowBook(args) {
  const bookInput = trimInput((args || [])[0]);
  const readerInput = trimInput((args || [])[1]);
  if (!bookInput || !readerInput) {
    return { code: 1, errors: [BORROW_USAGE] };
  }

  const books = readData('books');
  const readers = readData('readers');
  const loans = readData('loans');

  const book = findByCode(books, bookInput);
  if (!book) {
    return { code: 1, errors: [`Không có sách ${bookInput}`] };
  }

  const reader = findByCode(readers, readerInput);
  if (!reader) {
    return { code: 1, errors: [`Không có bạn đọc ${readerInput}`] };
  }

  const currentDate = today();
  if (loans.some(loan => loan.reader === reader.code && isOverdueLoan(loan, currentDate))) {
    return { code: 1, errors: [`${reader.code} có sách quá hạn, cần trả trước khi mượn`] };
  }

  if (activeLoansByReader(loans, reader.code).length >= 3) {
    return { code: 1, errors: [`${reader.code} đang mượn 3 cuốn, không mượn thêm được`] };
  }

  if (availableCopies(book, loans) <= 0) {
    return { code: 1, errors: [`Sách ${book.code} đã hết bản`] };
  }

  const newCode = nextLoanCode(loans);
  const dueDate = addDays(currentDate, 14);
  loans.push({
    code: newCode,
    book: book.code,
    reader: reader.code,
    borrow_date: currentDate,
    due_date: dueDate,
    return_date: null,
  });
  writeData('loans', loans);

  return {
    code: 0,
    lines: [`Đã tạo phiếu ${newCode}: ${book.code} cho ${reader.code}, hạn trả ${formatDate(dueDate)}`],
  };
}

module.exports = { borrowBook };
