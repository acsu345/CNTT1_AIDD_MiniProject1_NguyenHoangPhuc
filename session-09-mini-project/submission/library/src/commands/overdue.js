const { readData } = require('../store');
const { today, daysBetween, formatDate } = require('../dates');
const { isOverdueLoan } = require('../domain');

function listOverdue() {
  const currentDate = today();
  const loans = readData('loans');
  const overdueLoans = loans
    .filter(loan => isOverdueLoan(loan, currentDate))
    .sort((a, b) => a.due_date.localeCompare(b.due_date) || a.code.localeCompare(b.code));

  if (overdueLoans.length === 0) {
    return { code: 0, lines: ['Không có phiếu quá hạn'] };
  }

  const lines = overdueLoans.map(
    loan => `${loan.code} | ${loan.book} | ${loan.reader} | hạn ${formatDate(loan.due_date)} | trễ ${daysBetween(loan.due_date, currentDate)} ngày`
  );
  return { code: 0, lines };
}

module.exports = { listOverdue };
