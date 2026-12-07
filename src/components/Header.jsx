import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, ShoppingBag, UserRound } from "lucide-react";
import { useStore } from "../context/StoreContext";

export default function Header() {
  const { user, cartCount, openCart } = useStore();
  const [menuOpen, setMenuOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => setMenuOpen(false), [pathname]);

  return (
    <header className="site-header" data-header>
      <div className="wrap header-inner">
        <Link className="wordmark" to="/" aria-label="Monsterra home">
          <img className="brand-logo" src="/assets/icons/brand-logo.png" alt="Monsterra" />
        </Link>
        <button
          className="menu-toggle"
          aria-label={menuOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <Menu />
        </button>
        <nav className={`main-nav${menuOpen ? " is-open" : ""}`} aria-label="Main navigation">
          <Link to="/">Homepage</Link>
          <Link to="/about">About</Link>
          <Link to="/plants">Plants catalogue</Link>
          <Link to="/care">Plant care</Link>
          <Link to="/account">Account prototype</Link>
        </nav>
        <div className="header-actions">
          <Link to="/account" aria-label={user ? "My account" : "Account"}>
            <UserRound />
            <span>{user ? "My account" : ""}</span>
          </Link>
          <a
            href="#bag"
            aria-label={`Shopping bag, ${cartCount} items`}
            onClick={(event) => {
              event.preventDefault();
              openCart();
            }}
          >
            <ShoppingBag />
            <span className="bag-count">{cartCount}</span>
          </a>
        </div>
      </div>
    </header>
  );
}
