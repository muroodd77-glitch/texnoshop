import { Link } from 'react-router-dom';
import { ArrowRight, Smartphone, Camera, BatteryCharging, Cpu } from 'lucide-react';
import { iphoneReview } from '../data/iphoneReview';

export default function IphoneReviewTeaser() {
  const icons = [
    <Cpu size={19} key="cpu" />,
    <Camera size={19} key="cam" />,
    <BatteryCharging size={19} key="bat" />,
    <Smartphone size={19} key="mob" />,
  ];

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
                Читать гид по iPhone
                <ArrowRight size={19} />
              </Link>
              <Link to="/category/apple-iphone" className="btn btn-outline btn-lg">
                Весь каталог iPhone (11–18)
              </Link>
            </div>
          </div>

          <div className="review-teaser-visual">
            <img src={iphoneReview.heroImage} alt="Линейка Apple iPhone 17" />
            <div className="review-score-badge">
              <span>Рейтинг обзора</span>
              <strong>{iphoneReview.verdictScore}</strong>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
