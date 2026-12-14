import { Link } from 'react-router-dom';
import { ArrowRight, Cpu, Smartphone, ShieldCheck, Zap, Laptop } from 'lucide-react';

export default function Hero() {
  return (
    <section id="hero" className="hero">
      <div className="hero-bg-shapes">
        <div className="hero-orb hero-orb-1" />
        <div className="hero-orb hero-orb-2" />
      </div>

      <div className="container hero-inner">
        <div className="hero-content animate-in">
          <div className="hero-badge">
            <Cpu size={15} />
            <span>TEXNO SHOP · Электроника 2026 &amp; Telegram Mini App</span>
          </div>
          <h1 className="hero-title">
            Флагманская электроника <span className="gradient-text">без компромиссов</span>
          </h1>
          <p className="hero-description">
            Полный модельный ряд iPhone от 11 до 18 Pro Max, ноутбуки MacBook на Apple Silicon M1–M4,
            смартфоны Samsung Galaxy, игровые приставки и оригинальные аксессуары в одном приложении.
          </p>

          <div className="hero-cta-group">
            <Link to="/catalog" className="btn btn-primary btn-lg">
              Весь каталог техники
              <ArrowRight size={19} />
            </Link>
            <Link to="/category/apple-iphone" className="btn btn-outline btn-lg hero-secondary-btn">
              <Smartphone size={18} />
              Линейка iPhone
            </Link>
            <Link to="/category/macbook" className="btn btn-outline btn-lg hero-secondary-btn">
              <Laptop size={18} />
              MacBook M1–M4
            </Link>
          </div>

          <div className="hero-stats">
            <div className="hero-stat">
              <strong>19 категорий</strong>
              <span>Только проверенная техника</span>
            </div>
            <div className="hero-stat">
              <strong>от iPhone 11</strong>
              <span>до iPhone 17 / 18 (предв.)</span>
            </div>
            <div className="hero-stat">
              <strong>24/7</strong>
              <span>Заказ прямо в Telegram</span>
            </div>
          </div>
        </div>

        <div className="hero-image animate-in" style={{ animationDelay: '0.1s' }}>
          <div className="hero-showcase-stack">
            <Link to="/category/apple-iphone" className="hero-image-wrapper">
              <img
                src="https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5c/IPhone_17%2C_Air%2C_17_Pro%2C_and_Pro_max.jpg/960px-IPhone_17%2C_Air%2C_17_Pro%2C_and_Pro_max.jpg"
                alt="Линейка Apple iPhone 17 и 17 Pro в TEXNO SHOP"
                loading="eager"
              />
              <div className="hero-image-decoration" />
              <div className="hero-card-label">
                <span>Актуальная линейка Apple</span>
                <strong>iPhone 17 / Air / Pro / Pro Max</strong>
              </div>
            </Link>

            <div className="hero-floating-chip hero-chip-top">
              <Zap size={15} />
              <span>Выбор памяти и цвета</span>
            </div>
            <div className="hero-floating-chip hero-chip-bottom">
              <ShieldCheck size={15} />
              <span>Гарантия на технику 12 мес.</span>
            </div>
          </div>
        </div>
      </div>

      <div className="promo-marquee">
        <div className="promo-marquee-track">
          <span>📱 iPhone 11 – 17 Pro Max с конфигуратором памяти и цвета (+ предв. серия iPhone 18)</span>
          <span>💻 MacBook Air и Pro на чипах Apple M1, M2, M3, M4</span>
          <span>⚡ Samsung Galaxy S25 Ultra, Z Fold 6, Z Flip 6 и A-серия</span>
          <span>🎮 Консоли PlayStation 5, Xbox Series X|S, мониторы 4K и аудиотехника</span>
          <span>🚚 Быстрое оформление заказа прямо в Telegram Mini App</span>
          <span>📱 iPhone 11 – 17 Pro Max с конфигуратором памяти и цвета (+ предв. серия iPhone 18)</span>
          <span>💻 MacBook Air и Pro на чипах Apple M1, M2, M3, M4</span>
          <span>⚡ Samsung Galaxy S25 Ultra, Z Fold 6, Z Flip 6 и A-серия</span>
        </div>
      </div>
    </section>
  );
}
