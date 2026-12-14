import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles, Flame } from 'lucide-react';
import ProductCard from './ProductCard';

export default function NewArrivalsSection({
  title,
  subtitle,
  items = [],
  linkTo = '/catalog',
  linkLabel = 'Все предложения',
  variant = 'new',
  onProductClick,
  sectionClassName = '',
}) {
  if (!items || items.length === 0) return null;

  return (
    <section className={`section ${sectionClassName}`}>
      <div className="container">
        <div className="section-header-row">
          <div>
            <h2 className="section-title">
              {variant === 'hit' ? <Flame size={24} /> : <Sparkles size={24} />}
              {title}
            </h2>
            {subtitle && <p className="section-subtitle">{subtitle}</p>}
          </div>
          <Link to={linkTo} className="section-link-more">
            {linkLabel}
            <ArrowRight size={16} />
          </Link>
        </div>

        <div className="products-grid">
          {items.map((product, index) => (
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
