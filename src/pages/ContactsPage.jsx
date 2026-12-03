import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, MapPin, Phone, Mail, Clock, Send, Bot } from 'lucide-react';
import { useToast } from '../context/ToastContext';

export default function ContactsPage() {
  const { addToast } = useToast();
  const [msg, setMsg] = useState({ name: '', email: '', text: '' });

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!msg.name.trim() || !msg.email.trim() || !msg.text.trim()) return;
    addToast('Сообщение отправлено! Мы ответим в течение 15 минут.');
    setMsg({ name: '', email: '', text: '' });
  };

  return (
    <div className="page-enter page-top-offset">
      <div className="container">
        <div className="breadcrumbs">
          <Link to="/">Главная</Link>
          <ChevronRight size={14} />
          <span>Контакты</span>
        </div>

        <div className="section-header" style={{ marginBottom: 40 }}>
          <h1 className="section-title">Свяжитесь с нами</h1>
          <p className="section-subtitle">
            Ответим на вопросы по выбору iPhone, доставке и работе Telegram Mini App
          </p>
        </div>

        <div className="contacts-grid">
          <div className="contacts-info-card">
            <h3>Наши контакты</h3>
            <div className="contacts-list">
              <div className="contacts-item">
                <MapPin size={20} />
                <div>
                  <strong>Адрес шоурума</strong>
                  <span>г. Москва, ул. Тверская, д. 12</span>
                </div>
              </div>
              <div className="contacts-item">
                <Phone size={20} />
                <div>
                  <strong>Телефон поддержки</strong>
                  <span>+7 (800) 123-45-67</span>
                </div>
              </div>
              <div className="contacts-item">
                <Mail size={20} />
                <div>
                  <strong>Email</strong>
                  <span>info@styleshop.ru</span>
                </div>
              </div>
              <div className="contacts-item">
                <Clock size={20} />
                <div>
                  <strong>Режим работы</strong>
                  <span>Ежедневно с 09:00 до 21:00</span>
                </div>
              </div>
              <div className="contacts-item">
                <Bot size={20} />
                <div>
                  <strong>Telegram Бот</strong>
                  <span>Webhook + Mini App (Railway)</span>
                </div>
              </div>
            </div>
          </div>

          <form className="contacts-form-card" onSubmit={handleSubmit}>
            <h3>Написать сообщение</h3>
            <div className="form-group">
              <label htmlFor="c-name">Ваше имя</label>
              <input
                id="c-name"
                type="text"
                placeholder="Александр"
                value={msg.name}
                onChange={(e) => setMsg({ ...msg, name: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="c-email">Email</label>
              <input
                id="c-email"
                type="email"
                placeholder="name@example.com"
                value={msg.email}
                onChange={(e) => setMsg({ ...msg, email: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="c-text">Сообщение</label>
              <textarea
                id="c-text"
                rows={4}
                placeholder="Какой вопрос вас интересует?"
                value={msg.text}
                onChange={(e) => setMsg({ ...msg, text: e.target.value })}
                required
              />
            </div>
            <button type="submit" className="btn btn-primary btn-lg">
              <Send size={18} />
              Отправить сообщение
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
