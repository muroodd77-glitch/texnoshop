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
import IphoneConfigurator from '../components/IphoneConfigurator';

export default function IphoneReviewPage({ products }) {
  const [activeSlide, setActiveSlide] = useState(0);
  const iphoneProduct = products.find((p) => p.id === 1) || products[0];

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const icons = [<Cpu size={24} />, <Camera size={24} />, <BatteryCharging size={24} />, <Smartphone size={24} />];

  return (
    <div className="page-enter page-top-offset">
      <div className="container">
        <div className="breadcrumbs">
          <Link to="/">Главная</Link>
          <ChevronRight size={14} />
          <span>Обзор самого нового iPhone</span>
        </div>

        {/* Hero обзора */}
        <div className="review-hero animate-in">
          <div className="review-hero-content">
            <span className="review-pill">
              <Sparkles size={14} /> {iphoneReview.badge}
            </span>
            <h1 className="review-page-title">{iphoneReview.title}</h1>
            <p className="review-page-subtitle">{iphoneReview.subtitle}</p>
            <div className="review-verdict-row">
              <div className="review-verdict-box">
                <span>Вердикт редакции</span>
                <strong>{iphoneReview.verdictScore}</strong>
              </div>
              <a href="#buy-iphone" className="btn btn-primary btn-lg">
                Выбрать модель и цену ↓
              </a>
            </div>
          </div>
          <div className="review-hero-img">
            <img src={iphoneReview.heroImage} alt="iPhone 16 Pro Max" />
          </div>
        </div>

        {/* 4 ключевых показателя */}
        <div className="review-highlights-grid">
          {iphoneReview.highlights.map((item, idx) => (
            <div className="review-highlight-card animate-in" key={idx} style={{ animationDelay: `${idx * 0.08}s` }}>
              <div className="review-highlight-icon">{icons[idx]}</div>
              <div className="review-highlight-metric">{item.metric}</div>
              <h3>{item.label}</h3>
              <p>{item.detail}</p>
            </div>
          ))}
        </div>

        {/* Интерактивная галерея обзора */}
        <div className="review-gallery-section">
          <h2 className="section-title" style={{ marginBottom: 24 }}>Фотогалерея новинки</h2>
          <div className="review-gallery-viewer">
            <img src={iphoneReview.gallery[activeSlide].url} alt={iphoneReview.gallery[activeSlide].caption} />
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

        {/* Разделы обзора */}
        <div className="review-chapters">
          {iphoneReview.sections.map((sec, idx) => (
            <article className="review-chapter" key={idx}>
              <h2>{sec.title}</h2>
              <p>{sec.text}</p>
            </article>
          ))}
        </div>

        {/* Плюсы и минусы */}
        <div className="review-pros-cons">
          <div className="review-box pros">
            <h3><CheckCircle2 size={20} /> Главные плюсы</h3>
            <ul>
              {iphoneReview.pros.map((p, i) => <li key={i}>{p}</li>)}
            </ul>
          </div>
          <div className="review-box cons">
            <h3><AlertCircle size={20} /> Минусы</h3>
            <ul>
              {iphoneReview.cons.map((c, i) => <li key={i}>{c}</li>)}
            </ul>
          </div>
        </div>

        {/* Конфигуратор покупки прямо в конце обзора */}
        {iphoneProduct && (
          <div id="buy-iphone" className="review-buy-section">
            <div className="section-header" style={{ marginBottom: 28 }}>
              <h2 className="section-title">Соберите свой iPhone 16</h2>
              <p className="section-subtitle">
                Выберите модель, память и цвет — цена пересчитается мгновенно
              </p>
            </div>
            <div className="review-config-card">
              <IphoneConfigurator product={iphoneProduct} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
