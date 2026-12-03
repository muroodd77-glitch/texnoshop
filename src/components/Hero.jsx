import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles, Smartphone, ShieldCheck, Zap } from 'lucide-react';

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
            <Sparkles size={16} />
            <span>Флагманы Apple 2026 &amp; Telegram Mini App</span>
          </div>
          <h1 className="hero-title">
            Технологии и стиль <span className="gradient-text">нового уровня</span>
          </h1>
          <p className="hero-description">
            Новый iPhone 16 Pro Max с выбором модели и памяти, техника Apple, дизайнерская одежда и
            аксессуары с быстрой доставкой и поддержкой Telegram-бота.
          </p>

          <div className="hero-cta-group">
            <Link to="/catalog" className="btn btn-primary btn-lg">
              Перейти в каталог
              <ArrowRight size={20} />
            </Link>
            <Link to="/iphone-review" className="btn btn-outline btn-lg hero-secondary-btn">
              <Smartphone size={19} />
              Обзор iPhone 16 Pro
            </Link>
          </div>

          <div className="hero-stats">
            <div className="hero-stat">
              <strong>15 000+</strong>
              <span>Довольных клиентов</span>
            </div>
            <div className="hero-stat">
              <strong>100%</strong>
              <span>Оригинал Apple &amp; брендов</span>
            </div>
            <div className="hero-stat">
              <strong>24/7</strong>
              <span>Telegram Mini App</span>
            </div>
          </div>
        </div>

        <div className="hero-image animate-in" style={{ animationDelay: '0.12s' }}>
          <div className="hero-showcase-stack">
            <Link to="/product/1" className="hero-image-wrapper">
              <img
                src="https://images.unsplash.com/photo-1696446701796-da61225697cc?w=700&h=700&fit=crop"
                alt="Apple iPhone 16 Pro Max"
                loading="eager"
              />
              <div className="hero-image-decoration" />
              <div className="hero-card-label">
                <span>Новинка · Выбор памяти</span>
                <strong>iPhone 16 Series от 89 990 ₽</strong>
              </div>
            </Link>

            <div className="hero-floating-chip hero-chip-top">
              <Zap size={16} />
              <span>A18 Pro · 120 Гц</span>
            </div>
            <div className="hero-floating-chip hero-chip-bottom">
              <ShieldCheck size={16} />
              <span>Гарантия 1 год</span>
            </div>
          </div>
        </div>
      </div>

      {/* Бегущая строка преимуществ */}
      <div className="promo-marquee">
        <div className="promo-marquee-track">
          <span>🔥 ТОП НЕДЕЛИ: iPhone 16 Pro Max со скидкой до 20 000 ₽</span>
          <span>⚡ Быстрая доставка по всей России от 1 дня</span>
          <span>📱 Покупайте прямо в Telegram Mini App</span>
          <span>🎧 Новая линейка Apple MacBook M4 и AirPods Max</span>
          <span>🔥 ТОП НЕДЕЛИ: iPhone 16 Pro Max со скидкой до 20 000 ₽</span>
          <span>⚡ Быстрая доставка по всей России от 1 дня</span>
          <span>📱 Покупайте прямо в Telegram Mini App</span>
          <span>🎧 Новая линейка Apple MacBook M4 и AirPods Max</span>
        </div>
      </div>
    </section>
  );
}
