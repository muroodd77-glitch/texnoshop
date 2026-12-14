import { Link } from 'react-router-dom';
import { ArrowRight, Smartphone, Laptop, Layers } from 'lucide-react';
import ProductCard from './ProductCard';

export default function BrandShowcaseSection({
  title,
  subtitle,
  categorySlug,
  icon = 'smartphone',
  items = [],
  onProductClick,
  altBackground = false,
}) {
  if (!items || items.length === 0) return null;

  const IconComponent =
    icon === 'laptop' ? Laptop : icon === 'samsung' ? Layers : Smartphone;

  return (
    <section className={`section ${altBackground ? 'showcase-band' : ''}`}>
      <div className="container">
        <div className="section-header-row">
          <div>
            <h2 className="section-title">
              <IconComponent size={24} />
              {title}
            </h2>
            {subtitle && <p className="section-subtitle">{subtitle}</p>}
          </div>
          <Link to={`/category/${categorySlug}`} className="section-link-more">
            Перейти в раздел
            <ArrowRight size={16} />
          </Link>
        </div>

        <div className="products-grid">
          {items.slice(0, 4).map((product, index) => (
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
