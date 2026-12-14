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
        <span>Доставка и гарантия</span>
      </div>

      <About />

      <section className="section" style={{ paddingTop: 20 }}>
        <div className="container">
          <div className="about-tg-banner">
            <div>
              <span className="hero-badge" style={{ background: '#fff', color: 'var(--primary)', borderColor: '#bfdbfe' }}>
                <Bot size={16} />
                <span>Telegram Mini App · TEXNO SHOP</span>
              </span>
              <h2 style={{ fontSize: '1.85rem', marginBottom: 12, color: 'var(--black)' }}>
                Удобный подбор электроники в браузере и Telegram
              </h2>
              <p style={{ color: 'var(--text-secondary)', maxWidth: 640, marginBottom: 22 }}>
                TEXNO SHOP работает как веб-витрина и как Telegram Mini App с Webhook-ботом.
                Конфигурации памяти и цвета сохраняются в корзине, заказы попадают в админ-панель и
                Supabase, а неподтверждённые новинки (например, серия iPhone 18) честно помечены
                как предварительные.
              </p>
              <Link to="/catalog" className="btn btn-primary btn-lg">
                <Sparkles size={18} />
                Перейти в каталог
                <ArrowRight size={18} />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
