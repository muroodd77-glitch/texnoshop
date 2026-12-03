import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Flame, Star, Clock, ArrowRight, Sparkles } from 'lucide-react';
import IphoneConfigurator from './IphoneConfigurator';

export default function TopProductOfWeek({ product }) {
  const [activePhoto, setActivePhoto] = useState(0);
  const [timeLeft, setTimeLeft] = useState({ d: 3, h: 14, m: 42, s: 19 });

  useEffect(() => {
    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev.s > 0) return { ...prev, s: prev.s - 1 };
        if (prev.m > 0) return { ...prev, m: prev.m - 1, s: 59 };
        if (prev.h > 0) return { ...prev, h: prev.h - 1, m: 59, s: 59 };
        if (prev.d > 0) return { d: prev.d - 1, h: 23, m: 59, s: 59 };
        return { d: 6, h: 23, m: 59, s: 59 };
      });
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  if (!product) return null;
  const gallery = product.images || [product.image];

  const pad = (n) => String(n).padStart(2, '0');

  return (
    <section className="section top-week-section">
      <div className="container">
        <div className="top-week-card">
          <div className="top-week-glow" />

          <div className="top-week-header">
            <div className="top-week-badge">
              <Flame size={16} />
              <span>ТОП ТОВАР НЕДЕЛИ</span>
            </div>
            <div className="top-week-timer">
              <Clock size={16} />
              <span>До конца спеццены:</span>
              <div className="timer-blocks">
                <span>{pad(timeLeft.d)}д</span>:
                <span>{pad(timeLeft.h)}ч</span>:
                <span>{pad(timeLeft.m)}м</span>:
                <span>{pad(timeLeft.s)}с</span>
              </div>
            </div>
          </div>

          <div className="top-week-grid">
            {/* Левая колонка: интерактивная галерея */}
            <div className="top-week-gallery">
              <div className="top-week-main-img">
                <img src={gallery[activePhoto]} alt={product.name} />
                <div className="top-week-float-tag">
                  <Sparkles size={14} />
                  <span>Хит продаж №1</span>
                </div>
              </div>
              <div className="top-week-thumbs">
                {gallery.map((src, idx) => (
                  <button
                    key={idx}
                    type="button"
                    className={`top-week-thumb ${idx === activePhoto ? 'active' : ''}`}
                    onClick={() => setActivePhoto(idx)}
                  >
                    <img src={src} alt={`${product.name} ${idx + 1}`} />
                  </button>
                ))}
              </div>
            </div>

            {/* Правая колонка: выбор модели, памяти, цвета и цена снизу */}
            <div className="top-week-content">
              <div className="top-week-meta">
                <span className="product-category">{product.brand} · {product.category}</span>
                <div className="top-week-rating">
                  <Star size={16} fill="#f59e0b" stroke="#f59e0b" />
                  <strong>{product.rating}</strong>
                  <span>({product.reviews} отзывов)</span>
                </div>
              </div>

              <h2 className="top-week-title">{product.name}</h2>
              <p className="top-week-desc">{product.description}</p>

              <IphoneConfigurator product={product} />

              <div className="top-week-links">
                <Link to="/iphone-review" className="top-week-review-link">
                  <span>Читать полный обзор нового iPhone</span>
                  <ArrowRight size={16} />
                </Link>
                <Link to={`/product/${product.id}`} className="top-week-detail-link">
                  Все характеристики →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
