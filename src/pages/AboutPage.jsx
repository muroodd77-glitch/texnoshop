import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Bot, Sparkles, ArrowRight } from 'lucide-react';
import About from '../components/About';

export default function AboutPage() {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <div className="page-enter page-top-offset">
      <div className="container breadcrumbs">
        <Link to="/">Главная</Link>
        <ChevronRight size={14} />
        <span>О магазине</span>
      </div>

      <About />

      <section className="section" style={{ paddingTop: 20 }}>
        <div className="container">
          <div className="about-tg-banner">
            <div>
              <span className="hero-badge">
                <Bot size={16} />
                <span>Webhook + Telegram Mini App</span>
              </span>
              <h2 style={{ fontSize: '1.9rem', marginBottom: 12 }}>
                Удобный шопинг в браузере и прямо в Telegram
              </h2>
              <p style={{ color: 'var(--text-secondary)', maxWidth: 600, marginBottom: 24 }}>
                StyleShop интегрирован с Telegram Mini App и Webhook-ботом для Railway, а заказы
                синхронизируются с облачной базой Supabase. Вы получаете моментальные уведомления и
                единый каталог на всех устройствах.
              </p>
              <Link to="/catalog" className="btn btn-primary btn-lg">
                <Sparkles size={18} />
                Открыть каталог
                <ArrowRight size={18} />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
