const { daysBetween } = require('./dates');

function trimInput(raw) {
  return String(raw == null ? '' : raw).trim();
}

function findByCode(items, rawCode) {
  const normalized = trimInput(rawCode).toUpperCase();
  if (!normalized) return undefined;
  return items.find(item => item.code.toUpperCase() === normalized);
}

function availableCopies(book, loans) {
  const borrowed = loans.filter(loan => loan.book === book.code && loan.return_date === null).length;
  return book.copies - borrowed;
}

function formatBookLine(book, loans) {
  return `${book.code} | ${book.name} | ${book.author} | còn ${availableCopies(book, loans)}/${book.copies}`;
}

function activeLoansByReader(loans, readerCode) {
  return loans.filter(loan => loan.reader === readerCode && loan.return_date === null);
}

function isOverdueLoan(loan, currentDate) {
  return loan.return_date === null && daysBetween(loan.due_date, currentDate) > 0;
}

function nextLoanCode(loans) {
  let maxNum = 0;
  for (const loan of loans) {
    const match = String(loan.code || '').match(/\d+/);
    if (match) {
      const num = Number.parseInt(match[0], 10);
      if (num > maxNum) maxNum = num;
    }
  }
  return 'PM' + String(maxNum + 1).padStart(3, '0');
}

function normalizeVietnamese(text) {
  return String(text == null ? '' : text)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[đĐ]/g, 'd')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

module.exports = {
  trimInput,
  findByCode,
  availableCopies,
  formatBookLine,
  activeLoansByReader,
  isOverdueLoan,
  nextLoanCode,
  normalizeVietnamese,
};
