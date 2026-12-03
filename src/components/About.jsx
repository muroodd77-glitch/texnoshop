import { Award, Truck, Shield, Headphones } from 'lucide-react';

export default function About() {
  const features = [
    {
      icon: <Award size={32} />,
      title: 'Гарантия качества',
      description: 'Только оригинальные товары от проверенных поставщиков',
    },
    {
      icon: <Truck size={32} />,
      title: 'Быстрая доставка',
      description: 'Бесплатная доставка от 5 000 ₽ по всей России',
    },
    {
      icon: <Shield size={32} />,
      title: 'Безопасная оплата',
      description: 'Защищённые платежи и возврат в течение 30 дней',
    },
    {
      icon: <Headphones size={32} />,
      title: 'Поддержка 24/7',
      description: 'Наши специалисты всегда готовы помочь',
    },
  ];

  return (
    <section id="about" className="section about-section">
      <div className="container">
        <div className="section-header">
          <h2 className="section-title">О магазине</h2>
          <p className="section-subtitle">
            StyleShop — это премиальный интернет-магазин с широким ассортиментом
            качественных товаров для современного образа жизни
          </p>
        </div>
        <div className="features-grid">
          {features.map((feature, i) => (
            <div className="feature-card" key={i}>
              <div className="feature-icon">{feature.icon}</div>
              <h3>{feature.title}</h3>
              <p>{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
