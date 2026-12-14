import { ShieldCheck, Truck, Cpu, Headphones } from 'lucide-react';

export default function About() {
  const features = [
    {
      icon: <ShieldCheck size={30} />,
      title: 'Гарантия 12 месяцев',
      description: 'Проверка серийных номеров IMEI / S/N до оплаты и официальная гарантия магазина.',
    },
    {
      icon: <Truck size={30} />,
      title: 'Доставка от 2 часов',
      description: 'Курьерская доставка по Ташкенту в день заказа и отправка по всему Узбекистану.',
    },
    {
      icon: <Cpu size={30} />,
      title: 'Только оригинальная техника',
      description: 'Apple, Samsung, Sony, Microsoft, JBL, Marshall и сертифицированные аксессуары.',
    },
    {
      icon: <Headphones size={30} />,
      title: 'Поддержка в Telegram',
      description: 'Поможем выбрать конфигурацию памяти, перенести данные и оформить заказ в Mini App.',
    },
  ];

  return (
    <section id="about" className="section about-section">
      <div className="container">
        <div className="section-header">
          <h2 className="section-title">Доставка, гарантия и сервис TEXNO SHOP</h2>
          <p className="section-subtitle">
            Прозрачный подбор электроники с проверкой комплектаций и поддержкой Telegram Mini App.
            Демонстрационные цены и остатки явно помечены на витрине.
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
