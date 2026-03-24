import { useEffect, useState } from 'react';

// Shape of a single book from the API
interface Book {
  bookID: number;
  title: string;
  author: string;
  publisher: string;
  isbn: string;
  classification: string;
  category: string;
  pageCount: number;
  price: number;
}

// Full response envelope from GET /api/books
interface BooksResponse {
  books: Book[];
  totalCount: number;
  pageNum: number;
  pageSize: number;
  totalPages: number;
}

function BookList() {
  const [data, setData] = useState<BooksResponse | null>(null);
  const [pageNum, setPageNum] = useState(1);
  const [pageSize, setPageSize] = useState(5);
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  // Re-fetch whenever page, page size, or sort order changes
  useEffect(() => {
    fetch(
      `http://localhost:5000/api/books?pageNum=${pageNum}&pageSize=${pageSize}&sortOrder=${sortOrder}`
    )
      .then((res) => res.json())
      .then((d: BooksResponse) => setData(d))
      .catch((err) => console.error('Failed to fetch books:', err));
  }, [pageNum, pageSize, sortOrder]);

  // Changing page size resets back to page 1 so we don't land on a non-existent page
  const handlePageSizeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setPageSize(Number(e.target.value));
    setPageNum(1);
  };

  // Toggle between ascending and descending title sort
  const handleSortToggle = () => {
    setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    setPageNum(1);
  };

  if (!data) return <div className="text-center mt-5">Loading books...</div>;

  return (
    <div className="container my-4">
      <h1 className="mb-4">Bookstore</h1>

      {/* Controls: sort button, page size picker, and running count */}
      <div className="d-flex align-items-center gap-3 mb-3">
        <button className="btn btn-outline-secondary btn-sm" onClick={handleSortToggle}>
          Sort by Title {sortOrder === 'asc' ? '▲' : '▼'}
        </button>

        <div className="d-flex align-items-center gap-2">
          <label htmlFor="pageSizeSelect" className="mb-0">
            Results per page:
          </label>
          <select
            id="pageSizeSelect"
            className="form-select form-select-sm w-auto"
            value={pageSize}
            onChange={handlePageSizeChange}
          >
            <option value={5}>5</option>
            <option value={10}>10</option>
            <option value={20}>20</option>
          </select>
        </div>

        <span className="text-muted small">
          Showing {data.books.length} of {data.totalCount} books
        </span>
      </div>

      {/* Book table */}
      <div className="table-responsive">
        <table className="table table-striped table-bordered table-hover align-middle">
          <thead className="table-dark">
            <tr>
              <th>Title</th>
              <th>Author</th>
              <th>Publisher</th>
              <th>ISBN</th>
              <th>Classification</th>
              <th>Category</th>
              <th>Pages</th>
              <th>Price</th>
            </tr>
          </thead>
          <tbody>
            {data.books.map((book) => (
              <tr key={book.bookID}>
                <td>{book.title}</td>
                <td>{book.author}</td>
                <td>{book.publisher}</td>
                <td>{book.isbn}</td>
                <td>{book.classification}</td>
                <td>{book.category}</td>
                <td>{book.pageCount}</td>
                <td>${book.price.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination controls — generates a button for each page */}
      <nav>
        <ul className="pagination justify-content-center">
          <li className={`page-item ${pageNum === 1 ? 'disabled' : ''}`}>
            <button className="page-link" onClick={() => setPageNum(1)}>
              &laquo; First
            </button>
          </li>
          <li className={`page-item ${pageNum === 1 ? 'disabled' : ''}`}>
            <button className="page-link" onClick={() => setPageNum((p) => p - 1)}>
              &lsaquo; Prev
            </button>
          </li>

          {Array.from({ length: data.totalPages }, (_, i) => i + 1).map((p) => (
            <li key={p} className={`page-item ${p === pageNum ? 'active' : ''}`}>
              <button className="page-link" onClick={() => setPageNum(p)}>
                {p}
              </button>
            </li>
          ))}

          <li className={`page-item ${pageNum === data.totalPages ? 'disabled' : ''}`}>
            <button className="page-link" onClick={() => setPageNum((p) => p + 1)}>
              Next &rsaquo;
            </button>
          </li>
          <li className={`page-item ${pageNum === data.totalPages ? 'disabled' : ''}`}>
            <button className="page-link" onClick={() => setPageNum(data.totalPages)}>
              Last &raquo;
            </button>
          </li>
        </ul>
      </nav>

      <p className="text-center text-muted">
        Page {data.pageNum} of {data.totalPages}
      </p>
    </div>
  );
}

export default BookList;
