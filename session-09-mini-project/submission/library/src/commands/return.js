const { readData, writeData } = require('../store');
const { today, daysBetween, formatDate } = require('../dates');
const { trimInput, findByCode } = require('../domain');

const RETURN_USAGE = 'Cách dùng: node src/app.js return <mã phiếu>';

function returnBook(args) {
  const loanInput = trimInput((args || [])[0]);
  if (!loanInput) {
    return { code: 1, errors: [RETURN_USAGE] };
  }

  const loans = readData('loans');
  const loan = findByCode(loans, loanInput);
  if (!loan) {
    return { code: 1, errors: [`Không có phiếu ${loanInput}`] };
  }

  if (loan.return_date !== null) {
    return { code: 1, errors: [`Phiếu ${loan.code} đã trả ngày ${formatDate(loan.return_date)}`] };
  }

  const currentDate = today();
  loan.return_date = currentDate;
  writeData('loans', loans);

  const lateDays = daysBetween(loan.due_date, currentDate);
  const suffix = lateDays > 0 ? ` (trễ ${lateDays} ngày)` : '';
  return {
    code: 0,
    lines: [`Đã trả phiếu ${loan.code}: ${loan.book} của ${loan.reader}${suffix}`],
  };
}

module.exports = { returnBook };
