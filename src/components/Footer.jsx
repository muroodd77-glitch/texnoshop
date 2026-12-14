import { Link } from 'react-router-dom';
import { MapPin, Phone, Mail, Clock, Send, Bot } from 'lucide-react';
import { supabase } from '../utils/supabase';
import { useToast } from '../context/ToastContext';

export default function Footer() {
  const { addToast } = useToast();

  return (
    <footer id="contacts" className="footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-col">
            <Link to="/" className="logo footer-logo">
              <span className="logo-icon">T</span>
              <span className="logo-text">TEXNO SHOP</span>
            </Link>
            <p className="footer-about">
              Современный магазин электроники и цифровой техники: Apple iPhone, MacBook, Samsung Galaxy,
              планшеты, аудиотехника, мониторы, игровые консоли и аксессуары с поддержкой Telegram Mini App.
            </p>
            <div className="footer-bot-badge">
              <Bot size={16} />
              <span>Telegram Mini App · Единый каталог</span>
            </div>
          </div>

          <div className="footer-col">
            <h4>Разделы</h4>
            <ul>
              <li><Link to="/">Главная</Link></li>
              <li><Link to="/catalog">Весь каталог</Link></li>
              <li><Link to="/iphone-review">Обзор iPhone 17 / 18</Link></li>
              <li><Link to="/about">Доставка и гарантия</Link></li>
              <li><Link to="/contacts">Контакты</Link></li>
              <li><Link to="/admin">Админ-панель</Link></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Популярные категории</h4>
            <ul>
              <li><Link to="/category/apple-iphone">Apple iPhone (11 – 18 Pro Max)</Link></li>
              <li><Link to="/category/macbook">Apple MacBook Air / Pro</Link></li>
              <li><Link to="/category/samsung">Смартфоны Samsung Galaxy</Link></li>
              <li><Link to="/category/ipad">iPad и планшеты Samsung</Link></li>
              <li><Link to="/category/playstation">PlayStation и Xbox</Link></li>
              <li><Link to="/category/monitors">Мониторы и ноутбуки</Link></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Контакты</h4>
            <div className="footer-contacts">
              <div className="footer-contact">
                <MapPin size={16} />
                <span>г. Москва, Багратионовский пр-д, д. 7 (шоурум)</span>
              </div>
              <div className="footer-contact">
                <Phone size={16} />
                <span>+7 (800) 555-35-35</span>
              </div>
              <div className="footer-contact">
                <Mail size={16} />
                <span>info@texnoshop.ru</span>
              </div>
              <div className="footer-contact">
                <Clock size={16} />
                <span>Ежедневно: 09:00 — 21:00</span>
              </div>
            </div>
          </div>
        </div>

        <div className="footer-newsletter">
          <div className="newsletter-text">
            <h4>Новости о новинках и снижении цен</h4>
            <p>Подпишитесь, чтобы узнавать о новых поступлениях Apple, Samsung и акциях TEXNO SHOP</p>
          </div>
          <form
            className="newsletter-form"
            onSubmit={async (e) => {
              e.preventDefault();
              const input = e.target.elements.email;
              if (input.value) {
                try {
                  await supabase.from('newsletter_subscribers').insert([{ email: input.value.trim() }]);
                } catch {
                  // ignore offline
                }
                addToast('Вы успешно подписались на рассылку TEXNO SHOP!');
                input.value = '';
              }
            }}
          >
            <input type="email" name="email" placeholder="Ваш email" required />
            <button type="submit" className="btn btn-primary" aria-label="Подписаться">
              <Send size={18} />
            </button>
          </form>
        </div>

        <div className="footer-bottom">
          <p>© 2026 TEXNO SHOP. Интернет-магазин электроники и техники.</p>
          <p>Web App + Telegram Mini App · Цены и остатки витрины демонстрационные</p>
        </div>
      </div>
    </footer>
  );
}
