import { useCart } from '../CartContext';
import { useNavigate, useLocation } from 'react-router-dom';

function CartPage() {
  const { items, removeFromCart, updateQuantity, clearCart, totalItems, totalPrice } = useCart();
  const navigate = useNavigate();
  const location = useLocation();

  // The "from" state is passed when navigating to the cart, so we can go back to the same page
  const returnTo = (location.state as { from?: string })?.from || '/';

  const handleContinueShopping = () => {
    navigate(returnTo);
  };

  return (
    <div className="container my-4">
      <div className="row">
        <div className="col-lg-8">
          <h2 className="mb-4">Shopping Cart</h2>

          {items.length === 0 ? (
            <div className="alert alert-info">
              Your cart is empty.{' '}
              <button className="btn btn-link p-0" onClick={handleContinueShopping}>
                Browse books
              </button>
            </div>
          ) : (
            <>
              <div className="table-responsive">
                <table className="table table-hover align-middle">
                  <thead className="table-dark">
                    <tr>
                      <th>Book</th>
                      <th className="text-center" style={{ width: '140px' }}>
                        Quantity
                      </th>
                      <th className="text-end" style={{ width: '100px' }}>
                        Price
                      </th>
                      <th className="text-end" style={{ width: '110px' }}>
                        Subtotal
                      </th>
                      <th style={{ width: '60px' }}></th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((item) => (
                      <tr key={item.bookID}>
                        <td>
                          <strong>{item.title}</strong>
                        </td>
                        <td className="text-center">
                          {/* Bootstrap Input Group (Unique Feature #2) */}
                          <div className="input-group input-group-sm justify-content-center">
                            <button
                              className="btn btn-outline-secondary"
                              onClick={() => updateQuantity(item.bookID, item.quantity - 1)}
                            >
                              &minus;
                            </button>
                            <input
                              type="number"
                              className="form-control text-center"
                              style={{ maxWidth: '50px' }}
                              value={item.quantity}
                              min={1}
                              onChange={(e) =>
                                updateQuantity(item.bookID, parseInt(e.target.value) || 1)
                              }
                            />
                            <button
                              className="btn btn-outline-secondary"
                              onClick={() => updateQuantity(item.bookID, item.quantity + 1)}
                            >
                              +
                            </button>
                          </div>
                        </td>
                        <td className="text-end">${item.price.toFixed(2)}</td>
                        <td className="text-end fw-bold">
                          ${(item.price * item.quantity).toFixed(2)}
                        </td>
                        <td className="text-center">
                          <button
                            className="btn btn-outline-danger btn-sm"
                            onClick={() => removeFromCart(item.bookID)}
                            title="Remove"
                          >
                            &times;
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="d-flex justify-content-between mt-3">
                <button className="btn btn-outline-secondary" onClick={handleContinueShopping}>
                  &larr; Continue Shopping
                </button>
                <button className="btn btn-outline-danger" onClick={clearCart}>
                  Clear Cart
                </button>
              </div>
            </>
          )}
        </div>

        {/* Order Summary */}
        <div className="col-lg-4 mt-4 mt-lg-0">
          <div className="card shadow-sm border-primary">
            <div className="card-header bg-primary text-white">
              <h5 className="mb-0">Order Summary</h5>
            </div>
            <div className="card-body">
              {items.map((item) => (
                <div key={item.bookID} className="d-flex justify-content-between mb-2 small">
                  <span>
                    {item.title} &times; {item.quantity}
                  </span>
                  <span>${(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
              {items.length > 0 && <hr />}
              <div className="d-flex justify-content-between">
                <strong>Total ({totalItems} item{totalItems !== 1 ? 's' : ''})</strong>
                <strong className="text-success fs-5">${totalPrice.toFixed(2)}</strong>
              </div>
              {items.length > 0 && (
                <button className="btn btn-success w-100 mt-3" disabled>
                  Proceed to Checkout
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CartPage;
