import { Link } from 'react-router-dom';
import { TrendingUp, ArrowRight } from 'lucide-react';
import ProductCard from './ProductCard';

export default function PopularProducts({ products, onProductClick }) {
  const popular = products.filter((p) => p.popular).slice(0, 8);

  return (
    <section className="section popular-section">
      <div className="container">
        <div className="section-header-row">
          <div>
            <h2 className="section-title">
              <TrendingUp size={24} />
              Популярные товары
            </h2>
            <p className="section-subtitle">
              Самые востребованные модели электроники в TEXNO SHOP
            </p>
          </div>
          <Link to="/catalog" className="section-link-more">
            Смотреть все
            <ArrowRight size={16} />
          </Link>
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
