import { useState, useMemo, useEffect } from 'react';
import { SlidersHorizontal, ChevronDown, Search, PackageOpen } from 'lucide-react';
import ProductCard from './ProductCard';
import SkeletonCard from './SkeletonCard';

export default function Catalog({
  products = [],
  categories = [],
  searchQuery = '',
  onSearchChange,
  onProductClick,
  loading = false,
  initialCategory = 'Все',
  title = 'Каталог электроники TEXNO SHOP',
  subtitle = 'Фильтруйте по категориям, брендам, наличию и характеристикам',
  hideCategoryPills = false,
}) {
  const [activeCategory, setActiveCategory] = useState(initialCategory);
  const [selectedBrand, setSelectedBrand] = useState('Все бренды');
  const [availabilityFilter, setAvailabilityFilter] = useState('all');
  const [sortOrder, setSortOrder] = useState('default');
  const [sortOpen, setSortOpen] = useState(false);

  const categoryNames = useMemo(
    () => ['Все', ...categories.map((c) => c.name)],
    [categories]
  );

  const brandNames = useMemo(() => {
    const set = new Set(products.map((p) => p.brand).filter(Boolean));
    return ['Все бренды', ...Array.from(set).sort((a, b) => a.localeCompare(b, 'ru'))];
  }, [products]);

  useEffect(() => {
    if (initialCategory) {
      setActiveCategory(initialCategory);
    }
  }, [initialCategory]);

  const filtered = useMemo(() => {
    let result = [...products];

    if (activeCategory && activeCategory !== 'Все') {
      result = result.filter(
        (p) => p.category === activeCategory || p.categorySlug === activeCategory
      );
    }

    if (selectedBrand !== 'Все бренды') {
      result = result.filter((p) => p.brand === selectedBrand);
    }

    if (availabilityFilter === 'in_stock') {
      result = result.filter((p) => p.stock > 0 && p.availabilityStatus !== 'unconfirmed');
    } else if (availabilityFilter === 'sale') {
      result = result.filter((p) => p.oldPrice && p.oldPrice > p.price);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          (p.brand && p.brand.toLowerCase().includes(q)) ||
          (p.sku && p.sku.toLowerCase().includes(q)) ||
          p.description.toLowerCase().includes(q)
      );
    }

    if (sortOrder === 'price-asc') {
      result.sort((a, b) => a.price - b.price);
    } else if (sortOrder === 'price-desc') {
      result.sort((a, b) => b.price - a.price);
    } else if (sortOrder === 'rating') {
      result.sort((a, b) => b.rating - a.rating);
    } else if (sortOrder === 'discount') {
      const getDisc = (item) =>
        item.oldPrice && item.oldPrice > item.price
          ? (item.oldPrice - item.price) / item.oldPrice
          : 0;
      result.sort((a, b) => getDisc(b) - getDisc(a));
    }

    return result;
  }, [products, activeCategory, selectedBrand, availabilityFilter, searchQuery, sortOrder]);

  const sortLabels = {
    default: 'По умолчанию',
    'price-asc': 'Сначала дешевле',
    'price-desc': 'Сначала дороже',
    rating: 'По рейтингу',
    discount: 'По размеру скидки',
  };

  return (
    <section id="catalog" className="catalog section">
      <div className="container">
        {title && (
          <div className="section-header">
            <h2 className="section-title">{title}</h2>
            {subtitle && <p className="section-subtitle">{subtitle}</p>}
          </div>
        )}

        <div className="catalog-search-mobile">
          <Search size={18} />
          <input
            type="text"
            placeholder="Поиск iPhone, MacBook, Samsung, PS5..."
            value={searchQuery}
            onChange={(e) => onSearchChange?.(e.target.value)}
          />
        </div>

        {!hideCategoryPills && (
          <div className="categories-row">
            {categoryNames.map((cat) => (
              <button
                type="button"
                key={cat}
                className={`category-btn ${activeCategory === cat ? 'active' : ''}`}
                onClick={() => setActiveCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        )}

        <div className="catalog-toolbar">
          <span className="results-count">
            Найдено: {filtered.length}{' '}
            {filtered.length === 1
              ? 'модель'
              : filtered.length < 5
              ? 'модели'
              : 'моделей'}
          </span>

          <div className="catalog-filter-controls">
            <select
              className="filter-select"
              value={selectedBrand}
              onChange={(e) => setSelectedBrand(e.target.value)}
              aria-label="Фильтр по бренду"
            >
              {brandNames.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>

            <select
              className="filter-select"
              value={availabilityFilter}
              onChange={(e) => setAvailabilityFilter(e.target.value)}
              aria-label="Наличие и скидки"
            >
              <option value="all">Все позиции</option>
              <option value="in_stock">В наличии (демо)</option>
              <option value="sale">Со скидкой</option>
            </select>

            <div className="sort-dropdown">
              <button
                type="button"
                className="sort-btn"
                onClick={() => setSortOpen(!sortOpen)}
              >
                <SlidersHorizontal size={15} />
                {sortLabels[sortOrder]}
                <ChevronDown size={15} className={sortOpen ? 'rotated' : ''} />
              </button>
              {sortOpen && (
                <>
                  <div className="sort-overlay" onClick={() => setSortOpen(false)} />
                  <div className="sort-menu">
                    {Object.entries(sortLabels).map(([key, label]) => (
                      <button
                        type="button"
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
        </div>

        {loading ? (
          <div className="products-grid">
            {Array.from({ length: 8 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <PackageOpen size={60} strokeWidth={1.2} />
            <h3>Техника не найдена</h3>
            <p>Попробуйте изменить поисковый запрос или сбросить фильтры категории</p>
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
