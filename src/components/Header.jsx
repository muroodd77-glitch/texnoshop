import { useState, useEffect } from 'react';
import { NavLink, Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Search,
  ShoppingCart,
  Heart,
  Menu,
  X,
  Bot,
  Shield,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useFavorites } from '../context/FavoritesContext';
import { getTelegramWebApp } from '../utils/telegram';

export default function Header({
  onCartOpen,
  onFavoritesOpen,
  searchQuery,
  onSearchChange,
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const { totalItems } = useCart();
  const { favorites } = useFavorites();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const tgUser = getTelegramWebApp()?.initDataUnsafe?.user;

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 16);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  const handleSearchInput = (val) => {
    onSearchChange(val);
    if (val.trim() && location.pathname !== '/catalog') {
      navigate('/catalog');
    }
  };

  return (
    <header className={`header ${scrolled ? 'header-scrolled' : ''}`}>
      <div className="container header-inner">
        <Link to="/" className="logo">
          <span className="logo-icon">T</span>
          <span className="logo-text">TEXNO SHOP</span>
        </Link>

        <nav className={`nav ${mobileMenuOpen ? 'nav-open' : ''}`}>
          <button
            type="button"
            className="nav-close"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Закрыть меню"
          >
            <X size={22} />
          </button>
          <NavLink to="/" end className={({ isActive }) => (isActive ? 'active' : '')}>
            Главная
          </NavLink>
          <NavLink to="/catalog" className={({ isActive }) => (isActive ? 'active' : '')}>
            Каталог
          </NavLink>
          <NavLink to="/category/apple-iphone" className={({ isActive }) => (isActive ? 'active' : '')}>
            iPhone
          </NavLink>
          <NavLink to="/category/macbook" className={({ isActive }) => (isActive ? 'active' : '')}>
            MacBook
          </NavLink>
          <NavLink to="/category/samsung" className={({ isActive }) => (isActive ? 'active' : '')}>
            Samsung
          </NavLink>
          <NavLink to="/about" className={({ isActive }) => (isActive ? 'active' : '')}>
            Доставка
          </NavLink>
          <NavLink to="/contacts" className={({ isActive }) => (isActive ? 'active' : '')}>
            Контакты
          </NavLink>
          <NavLink
            to="/admin"
            className={({ isActive }) => `nav-admin-link ${isActive ? 'active' : ''}`}
          >
            <Shield size={14} />
            Админка
          </NavLink>
        </nav>

        <div className="header-actions">
          {tgUser && (
            <span className="tg-user-pill" title="Telegram Mini App">
              <Bot size={14} />
              <span>{tgUser.first_name}</span>
            </span>
          )}

          <div className={`search-wrapper ${searchOpen ? 'search-open' : ''}`}>
            <button
              type="button"
              className="icon-btn"
              onClick={() => setSearchOpen(!searchOpen)}
              aria-label="Поиск техники"
            >
              <Search size={19} />
            </button>
            <input
              type="text"
              className="search-input"
              placeholder="Поиск iPhone, MacBook..."
              value={searchQuery}
              onChange={(e) => handleSearchInput(e.target.value)}
            />
          </div>

          <button type="button" className="icon-btn" onClick={onFavoritesOpen} aria-label="Избранное">
            <Heart size={19} />
            {favorites.length > 0 && <span className="badge">{favorites.length}</span>}
          </button>

          <button type="button" className="icon-btn" onClick={onCartOpen} aria-label="Корзина">
            <ShoppingCart size={19} />
            {totalItems > 0 && <span className="badge">{totalItems}</span>}
          </button>

          <button
            type="button"
            className="icon-btn mobile-menu-btn"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Открыть меню"
          >
            <Menu size={21} />
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="nav-overlay" onClick={() => setMobileMenuOpen(false)} />
      )}
    </header>
  );
}
