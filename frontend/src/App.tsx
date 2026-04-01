import { Routes, Route, NavLink, useLocation, useNavigate } from 'react-router-dom';
import BookList from './components/BookList';
import CartPage from './components/CartPage';
import { useCart } from './CartContext';
import { useState } from 'react';

function App() {
  const { items, totalItems, totalPrice, removeFromCart } = useCart();
  const [offcanvasOpen, setOffcanvasOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <>
      {/* Navbar */}
      <nav className="navbar navbar-expand-md navbar-dark bg-dark sticky-top shadow">
        <div className="container-fluid">
          <NavLink className="navbar-brand fw-bold" to="/">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="currentColor" className="bi bi-book me-2" viewBox="0 0 16 16">
              <path d="M1 2.828c.885-.37 2.154-.769 3.388-.893 1.33-.134 2.458.063 3.112.752v9.746c-.935-.53-2.12-.603-3.213-.493-1.18.12-2.37.461-3.287.811zm7.5-.141c.654-.689 1.782-.886 3.112-.752 1.234.124 2.503.523 3.388.893v9.923c-.918-.35-2.107-.692-3.287-.81-1.094-.111-2.278-.039-3.213.492zM8 1.783C7.015.936 5.587.81 4.287.94c-1.514.153-3.042.672-3.994 1.105A.5.5 0 0 0 0 2.5v11a.5.5 0 0 0 .707.455c.882-.4 2.303-.881 3.68-1.02 1.409-.142 2.59.087 3.223.877a.5.5 0 0 0 .78 0c.633-.79 1.814-1.019 3.222-.877 1.378.139 2.8.62 3.681 1.02A.5.5 0 0 0 16 13.5v-11a.5.5 0 0 0-.293-.455c-.952-.433-2.48-.952-3.994-1.105C10.413.809 8.985.936 8 1.783"/>
            </svg>
            Bookstore
          </NavLink>

          <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navMenu">
            <span className="navbar-toggler-icon"></span>
          </button>

          <div className="collapse navbar-collapse" id="navMenu">
            <ul className="navbar-nav me-auto">
              <li className="nav-item">
                <NavLink className="nav-link" to="/">
                  Books
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink className="nav-link" to="/cart">
                  Cart
                </NavLink>
              </li>
            </ul>

            {/* Offcanvas Cart Toggle Button (Unique Feature #2 — Bootstrap Offcanvas) */}
            <button
              className="btn btn-outline-light position-relative"
              onClick={() => setOffcanvasOpen(true)}
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="currentColor" className="bi bi-cart3" viewBox="0 0 16 16">
                <path d="M0 1.5A.5.5 0 0 1 .5 1H2a.5.5 0 0 1 .485.379L2.89 3H14.5a.5.5 0 0 1 .491.592l-1.5 8A.5.5 0 0 1 13 12H4a.5.5 0 0 1-.491-.408L2.01 3.607 1.61 2H.5a.5.5 0 0 1-.5-.5M3.102 4l1.313 7h8.17l1.313-7zM5 12a2 2 0 1 0 0 4 2 2 0 0 0 0-4m7 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4m-7 1a1 1 0 1 1 0 2 1 1 0 0 1 0-2m7 0a1 1 0 1 1 0 2 1 1 0 0 1 0-2"/>
              </svg>
              {totalItems > 0 && (
                <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
                  {totalItems}
                  <span className="visually-hidden">items in cart</span>
                </span>
              )}
            </button>
          </div>
        </div>
      </nav>

      {/* Bootstrap Offcanvas — Quick Cart Preview (Unique Feature #2) */}
      {offcanvasOpen && <div className="offcanvas-backdrop fade show" onClick={() => setOffcanvasOpen(false)}></div>}
      <div
        className={`offcanvas offcanvas-end ${offcanvasOpen ? 'show' : ''}`}
        style={{ visibility: offcanvasOpen ? 'visible' : 'hidden' }}
        tabIndex={-1}
      >
        <div className="offcanvas-header bg-dark text-white">
          <h5 className="offcanvas-title">Your Cart</h5>
          <button
            type="button"
            className="btn-close btn-close-white"
            onClick={() => setOffcanvasOpen(false)}
          ></button>
        </div>
        <div className="offcanvas-body">
          {items.length === 0 ? (
            <p className="text-muted text-center mt-4">Your cart is empty</p>
          ) : (
            <>
              {items.map((item) => (
                <div key={item.bookID} className="d-flex justify-content-between align-items-start border-bottom py-2">
                  <div>
                    <strong className="d-block">{item.title}</strong>
                    <small className="text-muted">
                      {item.quantity} &times; ${item.price.toFixed(2)} = ${(item.price * item.quantity).toFixed(2)}
                    </small>
                  </div>
                  <button
                    className="btn btn-sm btn-outline-danger ms-2"
                    onClick={() => removeFromCart(item.bookID)}
                  >
                    &times;
                  </button>
                </div>
              ))}
              <hr />
              <div className="d-flex justify-content-between fw-bold fs-5">
                <span>Total</span>
                <span className="text-success">${totalPrice.toFixed(2)}</span>
              </div>
              <button
                className="btn btn-primary w-100 mt-3"
                onClick={() => {
                  setOffcanvasOpen(false);
                  navigate('/cart', { state: { from: location.pathname + location.search } });
                }}
              >
                Go to Cart
              </button>
            </>
          )}
        </div>
      </div>

      {/* Page Routes */}
      <Routes>
        <Route path="/" element={<BookList />} />
        <Route path="/cart" element={<CartPage />} />
      </Routes>
    </>
  );
}

export default App;
