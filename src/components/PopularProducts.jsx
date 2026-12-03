import { TrendingUp } from 'lucide-react';
import ProductCard from './ProductCard';

export default function PopularProducts({ products, onProductClick }) {
  const popular = products.filter((p) => p.popular);

  return (
    <section className="section popular-section">
      <div className="container">
        <div className="section-header">
          <h2 className="section-title">
            <TrendingUp size={28} />
            Популярные товары
          </h2>
          <p className="section-subtitle">Бестселлеры, которые выбирают наши клиенты</p>
        </div>
        <div className="products-grid">
          {popular.map((product, index) => (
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
