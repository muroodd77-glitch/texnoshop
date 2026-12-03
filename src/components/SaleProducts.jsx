import { Percent } from 'lucide-react';
import ProductCard from './ProductCard';

export default function SaleProducts({ products, onProductClick }) {
  const onSale = products
    .filter((p) => p.oldPrice)
    .sort((a, b) => {
      const discA = ((a.oldPrice - a.price) / a.oldPrice) * 100;
      const discB = ((b.oldPrice - b.price) / b.oldPrice) * 100;
      return discB - discA;
    })
    .slice(0, 4);

  return (
    <section className="section sale-section">
      <div className="container">
        <div className="section-header">
          <h2 className="section-title">
            <Percent size={28} />
            Товары со скидкой
          </h2>
          <p className="section-subtitle">Лучшие предложения по выгодным ценам</p>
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
