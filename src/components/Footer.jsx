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
              <span className="logo-icon">S</span>
              <span className="logo-text">StyleShop</span>
            </Link>
            <p className="footer-about">
              Многостраничный интернет-магазин и Telegram Mini App. Флагманская электроника Apple,
              одежда, обувь, аксессуары и товары для дома.
            </p>
            <div className="footer-bot-badge">
              <Bot size={16} />
              <span>Telegram Webhook Mini App · Railway Ready</span>
            </div>
          </div>

          <div className="footer-col">
            <h4>Страницы</h4>
            <ul>
              <li><Link to="/">Главная</Link></li>
              <li><Link to="/catalog">Каталог товаров</Link></li>
              <li><Link to="/product/1">Конфигуратор iPhone 16</Link></li>
              <li><Link to="/iphone-review">Обзор нового iPhone</Link></li>
              <li><Link to="/about">О магазине</Link></li>
              <li><Link to="/contacts">Контакты</Link></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Категории</h4>
            <ul>
              <li><Link to="/catalog?cat=Электроника">Электроника</Link></li>
              <li><Link to="/catalog?cat=Одежда">Одежда</Link></li>
              <li><Link to="/catalog?cat=Обувь">Обувь</Link></li>
              <li><Link to="/catalog?cat=Аксессуары">Аксессуары</Link></li>
              <li><Link to="/catalog?cat=Дом и быт">Дом и быт</Link></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Контакты</h4>
            <div className="footer-contacts">
              <div className="footer-contact">
                <MapPin size={16} />
                <span>г. Москва, ул. Тверская, д. 12</span>
              </div>
              <div className="footer-contact">
                <Phone size={16} />
                <span>+7 (800) 123-45-67</span>
              </div>
              <div className="footer-contact">
                <Mail size={16} />
                <span>info@styleshop.ru</span>
              </div>
              <div className="footer-contact">
                <Clock size={16} />
                <span>Пн-Вс: 09:00 — 21:00</span>
              </div>
            </div>
          </div>
        </div>

        <div className="footer-newsletter">
          <div className="newsletter-text">
            <h4>Подпишитесь на рассылку</h4>
            <p>Получайте новости о скидках, новых iPhone и закрытых распродажах</p>
          </div>
          <form
            className="newsletter-form"
            onSubmit={async (e) => {
              e.preventDefault();
              const input = e.target.elements.email;
              if (input.value) {
                try {
                  await supabase.from('newsletter_subscribers').insert([{ email: input.value.trim() }]);
                } catch {}
                addToast('Вы успешно подписались на рассылку!');
                input.value = '';
              }
            }}
          >
            <input
              type="email"
              name="email"
              placeholder="Ваш email"
              required
            />
            <button type="submit" className="btn btn-primary" aria-label="Отправить">
              <Send size={18} />
            </button>
          </form>
        </div>

        <div className="footer-bottom">
          <p>© 2026 StyleShop. Все права защищены.</p>
          <p>Web + Telegram Mini App</p>
        </div>
      </div>
    </footer>
  );
}
