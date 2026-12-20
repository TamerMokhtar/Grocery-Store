import { Link, NavLink } from 'react-router-dom';
import { useAppSelector } from '../../app/hooks';
import { useTheme } from '../../context/ThemeContext';
import { useCart } from '../../hooks/useCart';
import { Icon } from '../ui/Icon';
import { SearchBox } from './SearchBox';

const navClass = ({ isActive }: { isActive: boolean }) => (isActive ? 'nav-link active' : 'nav-link');

export function Header() {
  const { count } = useCart();
  const wishCount = useAppSelector((s) => s.wishlist.ids.length);
  const { mode, toggle } = useTheme();

  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link to="/" className="brand" aria-label="FreshCart home">
          <span className="brand-mark">🥬</span>
          <span className="brand-name">
            Fresh<span>Cart</span>
          </span>
        </Link>

        <nav className="main-nav" aria-label="Main">
          <NavLink to="/" end className={navClass}>
            Home
          </NavLink>
          <NavLink to="/shop" className={navClass}>
            Shop
          </NavLink>
          <NavLink to="/learn" className={navClass}>
            Patterns
          </NavLink>
        </nav>

        <SearchBox />

        <div className="header-actions">
          <button
            type="button"
            className="icon-btn"
            onClick={toggle}
            aria-label={`Switch to ${mode === 'light' ? 'dark' : 'light'} theme`}
          >
            <Icon name={mode === 'light' ? 'moon' : 'sun'} />
          </button>
          <Link to="/wishlist" className="icon-btn" aria-label={`Wishlist, ${wishCount} items`}>
            <Icon name="heart" />
            {wishCount > 0 && <span className="count-badge">{wishCount}</span>}
          </Link>
          <Link to="/cart" className="icon-btn icon-btn-cart" aria-label={`Cart, ${count} items`}>
            <Icon name="cart" />
            {count > 0 && <span className="count-badge accent">{count}</span>}
          </Link>
        </div>
      </div>
    </header>
  );
}
