import { Link } from 'react-router-dom';
import { Percent, ArrowRight } from 'lucide-react';
import ProductCard from './ProductCard';

export default function SaleProducts({ products, onProductClick }) {
  const onSale = products
    .filter((p) => p.oldPrice && p.oldPrice > p.price)
    .sort((a, b) => {
      const discA = ((a.oldPrice - a.price) / a.oldPrice) * 100;
      const discB = ((b.oldPrice - b.price) / b.oldPrice) * 100;
      return discB - discA;
    })
    .slice(0, 4);

  if (onSale.length === 0) return null;

  return (
    <section className="section sale-section">
      <div className="container">
        <div className="section-header-row">
          <div>
            <h2 className="section-title">
              <Percent size={24} />
              Скидки и спецпредложения
            </h2>
            <p className="section-subtitle">
              Выгодные предложения на технику Apple, Samsung и периферию (демо-акции)
            </p>
          </div>
          <Link to="/catalog" className="section-link-more">
            Все акции
            <ArrowRight size={16} />
          </Link>
        </div>
        <div className="products-grid">
          {onSale.map((product, index) => (
            <ProductCard
              key={product.id}
              product={product}
              index={index}
              onProductClick={onProductClick}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
