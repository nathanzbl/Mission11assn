import { useEffect, useState, useRef } from 'react';
import { useCart } from '../CartContext';
import { useNavigate, useSearchParams, useLocation } from 'react-router-dom';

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
  const [categories, setCategories] = useState<string[]>([]);
  const [searchParams, setSearchParams] = useSearchParams();
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const toastTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { addToCart, totalItems, totalPrice } = useCart();
  const navigate = useNavigate();
  const location = useLocation();

  // Read state from URL search params so we can restore position
  const pageNum = Number(searchParams.get('page') || '1');
  const pageSize = Number(searchParams.get('size') || '5');
  const sortOrder = (searchParams.get('sort') || 'asc') as 'asc' | 'desc';
  const selectedCategory = searchParams.get('category') || '';

  const updateParams = (updates: Record<string, string>) => {
    const params = new URLSearchParams(searchParams);
    for (const [key, value] of Object.entries(updates)) {
      if (value) {
        params.set(key, value);
      } else {
        params.delete(key);
      }
    }
    setSearchParams(params);
  };

  // Fetch categories on mount
  useEffect(() => {
    fetch('http://localhost:5000/api/books/categories')
      .then((res) => res.json())
      .then((cats: string[]) => setCategories(cats))
      .catch((err) => console.error('Failed to fetch categories:', err));
  }, []);

  // Re-fetch whenever page, page size, sort order, or category changes
  useEffect(() => {
    let url = `http://localhost:5000/api/books?pageNum=${pageNum}&pageSize=${pageSize}&sortOrder=${sortOrder}`;
    if (selectedCategory) {
      url += `&category=${encodeURIComponent(selectedCategory)}`;
    }
    fetch(url)
      .then((res) => res.json())
      .then((d: BooksResponse) => setData(d))
      .catch((err) => console.error('Failed to fetch books:', err));
  }, [pageNum, pageSize, sortOrder, selectedCategory]);

  const handlePageSizeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    updateParams({ size: e.target.value, page: '1' });
  };

  const handleSortToggle = () => {
    updateParams({ sort: sortOrder === 'asc' ? 'desc' : 'asc', page: '1' });
  };

  const handleCategoryChange = (cat: string) => {
    updateParams({ category: cat, page: '1' });
  };

  const setPage = (p: number) => {
    updateParams({ page: String(p) });
  };

  const handleAddToCart = (book: Book) => {
    addToCart({ bookID: book.bookID, title: book.title, price: book.price });
    // Show toast notification
    if (toastTimeout.current) clearTimeout(toastTimeout.current);
    setToastMessage(`"${book.title}" added to cart!`);
    setShowToast(true);
    toastTimeout.current = setTimeout(() => setShowToast(false), 3000);
  };

  if (!data) return <div className="text-center mt-5">Loading books...</div>;

  return (
    <div className="container-fluid px-4 my-4">
      <div className="row">
        {/* Sidebar — Category Filter */}
        <div className="col-lg-2 col-md-3 mb-4">
          <div className="card shadow-sm">
            <div className="card-header bg-dark text-white">
              <h6 className="mb-0">Categories</h6>
            </div>
            <div className="list-group list-group-flush">
              <button
                className={`list-group-item list-group-item-action ${selectedCategory === '' ? 'active' : ''}`}
                onClick={() => handleCategoryChange('')}
              >
                All Categories
              </button>
              {categories.map((cat) => (
                <button
                  key={cat}
                  className={`list-group-item list-group-item-action ${selectedCategory === cat ? 'active' : ''}`}
                  onClick={() => handleCategoryChange(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Main Content — Book Grid */}
        <div className="col-lg-7 col-md-6">
          {/* Controls Row */}
          <div className="row align-items-center mb-3 g-2">
            <div className="col-auto">
              <button className="btn btn-outline-secondary btn-sm" onClick={handleSortToggle}>
                Sort by Title {sortOrder === 'asc' ? '▲' : '▼'}
              </button>
            </div>
            <div className="col-auto d-flex align-items-center gap-2">
              <label htmlFor="pageSizeSelect" className="mb-0 small">
                Per page:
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
            <div className="col-auto">
              <span className="badge bg-secondary">
                {data.totalCount} book{data.totalCount !== 1 ? 's' : ''}
                {selectedCategory ? ` in "${selectedCategory}"` : ''}
              </span>
            </div>
          </div>

          {/* Book Cards Grid */}
          <div className="row row-cols-1 g-3">
            {data.books.map((book) => (
              <div key={book.bookID} className="col">
                <div className="card shadow-sm h-100">
                  <div className="card-body">
                    <div className="row">
                      <div className="col-md-8">
                        <h5 className="card-title">{book.title}</h5>
                        <h6 className="card-subtitle mb-2 text-muted">by {book.author}</h6>
                        <p className="card-text small mb-1">
                          <strong>Publisher:</strong> {book.publisher}
                        </p>
                        <p className="card-text small mb-1">
                          <strong>ISBN:</strong> {book.isbn}
                        </p>
                        <p className="card-text small mb-1">
                          <strong>Classification:</strong> {book.classification} &middot;{' '}
                          <strong>Category:</strong> {book.category}
                        </p>
                        <p className="card-text small mb-0">
                          <strong>Pages:</strong> {book.pageCount}
                        </p>
                      </div>
                      <div className="col-md-4 d-flex flex-column align-items-end justify-content-between">
                        <span className="fs-4 fw-bold text-success">${book.price.toFixed(2)}</span>
                        <button
                          className="btn btn-primary mt-2"
                          onClick={() => handleAddToCart(book)}
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-cart-plus me-1" viewBox="0 0 16 16">
                            <path d="M9 5.5a.5.5 0 0 0-1 0V7H6.5a.5.5 0 0 0 0 1H8v1.5a.5.5 0 0 0 1 0V8h1.5a.5.5 0 0 0 0-1H9z"/>
                            <path d="M.5 1a.5.5 0 0 0 0 1h1.11l.401 1.607 1.498 7.985A.5.5 0 0 0 4 12h1a2 2 0 1 0 0 4 2 2 0 0 0 0-4h7a2 2 0 1 0 0 4 2 2 0 0 0 0-4h1a.5.5 0 0 0 .491-.408l1.5-8A.5.5 0 0 0 14.5 3H2.89l-.405-1.621A.5.5 0 0 0 2 1zm3.915 10L3.102 4h10.796l-1.313 7zM6 14a1 1 0 1 1-2 0 1 1 0 0 1 2 0m7 0a1 1 0 1 1-2 0 1 1 0 0 1 2 0"/>
                          </svg>
                          Add to Cart
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination controls */}
          <nav className="mt-4">
            <ul className="pagination justify-content-center">
              <li className={`page-item ${pageNum === 1 ? 'disabled' : ''}`}>
                <button className="page-link" onClick={() => setPage(1)}>
                  &laquo; First
                </button>
              </li>
              <li className={`page-item ${pageNum === 1 ? 'disabled' : ''}`}>
                <button className="page-link" onClick={() => setPage(pageNum - 1)}>
                  &lsaquo; Prev
                </button>
              </li>

              {Array.from({ length: data.totalPages }, (_, i) => i + 1).map((p) => (
                <li key={p} className={`page-item ${p === pageNum ? 'active' : ''}`}>
                  <button className="page-link" onClick={() => setPage(p)}>
                    {p}
                  </button>
                </li>
              ))}

              <li className={`page-item ${pageNum === data.totalPages ? 'disabled' : ''}`}>
                <button className="page-link" onClick={() => setPage(pageNum + 1)}>
                  Next &rsaquo;
                </button>
              </li>
              <li className={`page-item ${pageNum === data.totalPages ? 'disabled' : ''}`}>
                <button className="page-link" onClick={() => setPage(data.totalPages)}>
                  Last &raquo;
                </button>
              </li>
            </ul>
          </nav>

          <p className="text-center text-muted">
            Page {data.pageNum} of {data.totalPages}
          </p>
        </div>

        {/* Sidebar — Cart Summary */}
        <div className="col-lg-3 col-md-3 mb-4">
          <div className="card shadow-sm border-primary">
            <div className="card-header bg-primary text-white d-flex justify-content-between align-items-center">
              <h6 className="mb-0">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-cart me-1" viewBox="0 0 16 16">
                  <path d="M0 1.5A.5.5 0 0 1 .5 1H2a.5.5 0 0 1 .485.379L2.89 3H14.5a.5.5 0 0 1 .491.592l-1.5 8A.5.5 0 0 1 13 12H4a.5.5 0 0 1-.491-.408L2.01 3.607 1.61 2H.5a.5.5 0 0 1-.5-.5M3.102 4l1.313 7h8.17l1.313-7zM5 12a2 2 0 1 0 0 4 2 2 0 0 0 0-4m7 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4m-7 1a1 1 0 1 1 0 2 1 1 0 0 1 0-2m7 0a1 1 0 1 1 0 2 1 1 0 0 1 0-2"/>
                </svg>
                Cart Summary
              </h6>
              {totalItems > 0 && (
                <span className="badge bg-light text-primary">{totalItems}</span>
              )}
            </div>
            <div className="card-body">
              {totalItems === 0 ? (
                <p className="text-muted mb-0 text-center">Your cart is empty</p>
              ) : (
                <>
                  <p className="mb-1">
                    <strong>{totalItems}</strong> item{totalItems !== 1 ? 's' : ''} in cart
                  </p>
                  <p className="fs-5 fw-bold text-success mb-3">
                    Total: ${totalPrice.toFixed(2)}
                  </p>
                  <button
                    className="btn btn-primary w-100"
                    onClick={() => navigate('/cart', { state: { from: location.pathname + location.search } })}
                  >
                    View Cart
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Bootstrap Toast notification (Unique Feature #1) */}
      <div
        className="toast-container position-fixed bottom-0 end-0 p-3"
        style={{ zIndex: 1055 }}
      >
        <div
          className={`toast align-items-center text-bg-success border-0 ${showToast ? 'show' : ''}`}
          role="alert"
        >
          <div className="d-flex">
            <div className="toast-body">{toastMessage}</div>
            <button
              type="button"
              className="btn-close btn-close-white me-2 m-auto"
              onClick={() => setShowToast(false)}
            ></button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default BookList;
