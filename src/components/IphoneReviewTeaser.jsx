import { Link } from 'react-router-dom';
import { ArrowRight, Smartphone, Camera, BatteryCharging, Cpu } from 'lucide-react';
import { iphoneReview } from '../data/iphoneReview';

export default function IphoneReviewTeaser() {
  const icons = [<Cpu size={20} />, <Camera size={20} />, <BatteryCharging size={20} />, <Smartphone size={20} />];

  return (
    <section className="section review-teaser-section">
      <div className="container">
        <div className="review-teaser-box">
          <div className="review-teaser-info">
            <span className="review-pill">{iphoneReview.badge}</span>
            <h2>{iphoneReview.title}</h2>
            <p>{iphoneReview.subtitle}</p>

            <div className="review-mini-grid">
              {iphoneReview.highlights.map((h, i) => (
                <div className="review-mini-stat" key={i}>
                  <div className="review-mini-icon">{icons[i]}</div>
                  <div>
                    <strong>{h.metric}</strong>
                    <span>{h.label}</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="review-teaser-actions">
              <Link to="/iphone-review" className="btn btn-primary btn-lg">
                Читать полный обзор
                <ArrowRight size={20} />
              </Link>
              <Link to="/product/1" className="btn btn-outline btn-lg">
                Выбрать модель и память
              </Link>
            </div>
          </div>

          <div className="review-teaser-visual">
            <img src={iphoneReview.heroImage} alt="Обзор iPhone 16 Pro Max" />
            <div className="review-score-badge">
              <span>Оценка редакции</span>
              <strong>{iphoneReview.verdictScore}</strong>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
