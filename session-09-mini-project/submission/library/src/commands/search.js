const { readData } = require('../store');
const { formatBookLine, normalizeVietnamese } = require('../domain');

const SEARCH_USAGE = 'Cách dùng: node src/app.js search <từ khóa>';

function searchBooks(args) {
  const rawKeyword = (args || []).join(' ').replace(/\s+/g, ' ').trim();
  if (!rawKeyword) {
    return { code: 1, errors: [SEARCH_USAGE] };
  }

  const query = normalizeVietnamese(rawKeyword);
  const books = readData('books');
  const loans = readData('loans');

  const matched = books.filter(
    book =>
      normalizeVietnamese(book.name).includes(query) ||
      normalizeVietnamese(book.author).includes(query)
  );

  if (matched.length === 0) {
    return { code: 0, lines: [`Không tìm thấy sách cho "${rawKeyword}"`] };
  }

  return { code: 0, lines: matched.map(book => formatBookLine(book, loans)) };
}

module.exports = { searchBooks };
