import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <div>
          <div className="brand">
            <span className="brand-mark">🥬</span>
            <span className="brand-name">
              Fresh<span>Cart</span>
            </span>
          </div>
          <p className="muted">An educational project: React, Redux Toolkit and classic design patterns.</p>
        </div>
        <div className="footer-links">
          <Link to="/shop">Shop</Link>
          <Link to="/learn">Design patterns</Link>
          <Link to="/wishlist">Wishlist</Link>
        </div>
        <p className="muted small">Demo only – no real orders, payments or data collection.</p>
      </div>
    </footer>
  );
}
