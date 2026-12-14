import { Link } from 'react-router-dom';
import { ArrowRight, Grid } from 'lucide-react';
import { getCategoryProducts } from '../services/catalogService';

export default function CategoryGrid({ categories = [], products = [] }) {
  return (
    <section className="section">
      <div className="container">
        <div className="section-header-row">
          <div>
            <h2 className="section-title">
              <Grid size={24} />
              Категории электроники
            </h2>
            <p className="section-subtitle">
              19 специализированных разделов с реальными моделями и индивидуальными страницами
            </p>
          </div>
          <Link to="/catalog" className="section-link-more">
            Все товары
            <ArrowRight size={16} />
          </Link>
        </div>

        <div className="categories-showcase-grid">
          {categories.map((cat) => {
            const count = getCategoryProducts(products, cat.slug, categories).length;
            return (
              <Link key={cat.slug} to={`/category/${cat.slug}`} className="category-tile">
                <div className="category-tile-thumb">
                  <img src={cat.bannerImage} alt={cat.name} loading="lazy" />
                </div>
                <div className="category-tile-body">
                  <div className="category-tile-group">{cat.group}</div>
                  <div className="category-tile-name">{cat.name}</div>
                  <div className="category-tile-count">
                    {count}{' '}
                    {count === 1 ? 'позиция' : count > 1 && count < 5 ? 'позиции' : 'позиций'}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
