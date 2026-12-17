const { readData } = require('../store');
const { formatBookLine } = require('../domain');

function listBooks() {
  const books = readData('books');
  const loans = readData('loans');
  const lines = books.map(book => formatBookLine(book, loans));
  return { code: 0, lines };
}

module.exports = { listBooks };
