import { useState, useMemo, useEffect } from 'react';
import { SlidersHorizontal, ChevronDown, Search, PackageOpen } from 'lucide-react';
import ProductCard from './ProductCard';
import SkeletonCard from './SkeletonCard';
import { categories } from '../data/products';

export default function Catalog({
  products,
  searchQuery,
  onSearchChange,
  onProductClick,
  loading,
  initialCategory = 'Все',
  title = 'Каталог товаров',
  subtitle = 'Выберите категорию, модель и характеристики',
}) {
  const [activeCategory, setActiveCategory] = useState(initialCategory);
  const [sortOrder, setSortOrder] = useState('default');
  const [sortOpen, setSortOpen] = useState(false);

  useEffect(() => {
    if (initialCategory && categories.includes(initialCategory)) {
      setActiveCategory(initialCategory);
    }
  }, [initialCategory]);

  const filtered = useMemo(() => {
    let result = [...products];

    if (activeCategory !== 'Все') {
      result = result.filter((p) => p.category === activeCategory);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)
      );
    }

    if (sortOrder === 'price-asc') {
      result.sort((a, b) => a.price - b.price);
    } else if (sortOrder === 'price-desc') {
      result.sort((a, b) => b.price - a.price);
    } else if (sortOrder === 'rating') {
      result.sort((a, b) => b.rating - a.rating);
    }

    return result;
  }, [products, activeCategory, searchQuery, sortOrder]);

  const sortLabels = {
    default: 'По умолчанию',
    'price-asc': 'Сначала дешёвые',
    'price-desc': 'Сначала дорогие',
    rating: 'По рейтингу',
  };

  return (
    <section id="catalog" className="catalog section">
      <div className="container">
        <div className="section-header">
          <h2 className="section-title">{title}</h2>
          <p className="section-subtitle">{subtitle}</p>
        </div>

        <div className="catalog-search-mobile">
          <Search size={18} />
          <input
            type="text"
            placeholder="Поиск товаров..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </div>

        <div className="categories-row">
          {categories.map((cat) => (
            <button
              key={cat}
              className={`category-btn ${activeCategory === cat ? 'active' : ''}`}
              onClick={() => setActiveCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="catalog-toolbar">
          <span className="results-count">
            Найдено: {filtered.length}{' '}
            {filtered.length === 1
              ? 'товар'
              : filtered.length < 5
              ? 'товара'
              : 'товаров'}
          </span>

          <div className="sort-dropdown">
            <button
              className="sort-btn"
              onClick={() => setSortOpen(!sortOpen)}
            >
              <SlidersHorizontal size={16} />
              {sortLabels[sortOrder]}
              <ChevronDown size={16} className={sortOpen ? 'rotated' : ''} />
            </button>
            {sortOpen && (
              <>
                <div className="sort-overlay" onClick={() => setSortOpen(false)} />
                <div className="sort-menu">
                  {Object.entries(sortLabels).map(([key, label]) => (
                    <button
                      key={key}
                      className={`sort-option ${sortOrder === key ? 'active' : ''}`}
                      onClick={() => {
                        setSortOrder(key);
                        setSortOpen(false);
                      }}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>

        {loading ? (
          <div className="products-grid">
            {Array.from({ length: 8 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <PackageOpen size={64} strokeWidth={1} />
            <h3>Товары не найдены</h3>
            <p>Попробуйте изменить запрос поиска или выбрать другую категорию</p>
          </div>
        ) : (
          <div className="products-grid">
            {filtered.map((product, index) => (
              <ProductCard
                key={product.id}
                product={product}
                index={index}
                onProductClick={onProductClick}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
