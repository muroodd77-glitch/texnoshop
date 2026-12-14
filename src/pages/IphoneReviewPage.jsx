import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronRight,
  Cpu,
  Camera,
  BatteryCharging,
  Smartphone,
  CheckCircle2,
  AlertCircle,
  Sparkles,
} from 'lucide-react';
import { iphoneReview } from '../data/iphoneReview';
import ProductConfigurator from '../components/ProductConfigurator';

export default function IphoneReviewPage({ products = [], onBuyNow }) {
  const [activeSlide, setActiveSlide] = useState(0);
  const iphoneProduct =
    products.find((p) => p.id === 3) ||
    products.find((p) => p.categorySlug === 'apple-iphone' && p.isConfirmed !== false) ||
    products[0];

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const icons = [
    <Cpu size={22} key="cpu" />,
    <Camera size={22} key="cam" />,
    <BatteryCharging size={22} key="bat" />,
    <Smartphone size={22} key="mob" />,
  ];

  return (
    <div className="page-enter page-top-offset">
      <div className="container">
        <div className="breadcrumbs">
          <Link to="/">Главная</Link>
          <ChevronRight size={14} />
          <Link to="/category/apple-iphone">Apple iPhone</Link>
          <ChevronRight size={14} />
          <span>Обзор линейки iPhone</span>
        </div>

        <div className="review-hero animate-in">
          <div className="review-hero-content">
            <span className="review-pill">
              <Sparkles size={14} /> {iphoneReview.badge}
            </span>
            <h1 className="review-page-title">{iphoneReview.title}</h1>
            <p className="review-page-subtitle">{iphoneReview.subtitle}</p>
            <div className="review-verdict-row">
              <div className="review-verdict-box">
                <span>Оценка гида</span>
                <strong>{iphoneReview.verdictScore}</strong>
              </div>
              <a href="#buy-iphone" className="btn btn-primary btn-lg">
                Выбрать модель и память ↓
              </a>
            </div>
          </div>
          <div className="review-hero-img">
            <img src={iphoneReview.heroImage} alt="Линейка Apple iPhone 17" />
          </div>
        </div>

        <div className="review-highlights-grid">
          {iphoneReview.highlights.map((item, idx) => (
            <div
              className="review-highlight-card animate-in"
              key={idx}
              style={{ animationDelay: `${idx * 0.06}s` }}
            >
              <div className="review-highlight-icon">{icons[idx]}</div>
              <div className="review-highlight-metric">{item.metric}</div>
              <h3>{item.label}</h3>
              <p>{item.detail}</p>
            </div>
          ))}
        </div>

        <div className="review-gallery-section">
          <h2 className="section-title" style={{ marginBottom: 20 }}>
            Фотогалерея линейки
          </h2>
          <div className="review-gallery-viewer">
            <img
              src={iphoneReview.gallery[activeSlide].url}
              alt={iphoneReview.gallery[activeSlide].caption}
            />
            <div className="review-gallery-caption">
              {iphoneReview.gallery[activeSlide].caption}
            </div>
          </div>
          <div className="review-gallery-thumbs">
            {iphoneReview.gallery.map((g, idx) => (
              <button
                key={idx}
                type="button"
                className={`review-gallery-thumb ${idx === activeSlide ? 'active' : ''}`}
                onClick={() => setActiveSlide(idx)}
              >
                <img src={g.url} alt={g.caption} />
              </button>
            ))}
          </div>
        </div>

        <div className="review-chapters">
          {iphoneReview.sections.map((sec, idx) => (
            <article className="review-chapter" key={idx}>
              <h2>{sec.title}</h2>
              <p>{sec.text}</p>
            </article>
          ))}
        </div>

        <div className="review-pros-cons">
          <div className="review-box pros">
            <h3>
              <CheckCircle2 size={19} /> Главные плюсы
            </h3>
            <ul>
              {iphoneReview.pros.map((p, i) => (
                <li key={i}>{p}</li>
              ))}
            </ul>
          </div>
          <div className="review-box cons">
            <h3>
              <AlertCircle size={19} /> На что обратить внимание
            </h3>
            <ul>
              {iphoneReview.cons.map((c, i) => (
                <li key={i}>{c}</li>
              ))}
            </ul>
          </div>
        </div>

        {iphoneProduct && (
          <div id="buy-iphone" className="review-buy-section">
            <div className="section-header" style={{ marginBottom: 24 }}>
              <h2 className="section-title">Конфигуратор {iphoneProduct.name}</h2>
              <p className="section-subtitle">
                Выберите модель, объём памяти и цвет — или откройте весь каталог Apple iPhone (от
                11 до 18 Pro Max)
              </p>
            </div>
            <div className="review-config-card">
              <ProductConfigurator product={iphoneProduct} onBuyNow={onBuyNow} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
