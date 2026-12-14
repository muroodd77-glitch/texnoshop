import { useState, useMemo, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ChevronRight, ArrowLeft } from 'lucide-react';
import Catalog from '../components/Catalog';
import { getCategoryBySlug } from '../data/categories';
import { getCategoryProducts } from '../services/catalogService';

const SERIES_FILTERS = {
  'apple-iphone': [
    { id: 'all', label: 'Все iPhone (11–18)' },
    { id: '18', label: 'iPhone 18 (предв.)' },
    { id: '17', label: 'iPhone 17 / Air' },
    { id: '16', label: 'iPhone 16 Series' },
    { id: '15', label: 'iPhone 15 Series' },
    { id: '14', label: 'iPhone 14 Series' },
    { id: '13', label: 'iPhone 13 / mini' },
    { id: '12', label: 'iPhone 12 / mini' },
    { id: '11', label: 'iPhone 11 Series' },
  ],
  macbook: [
    { id: 'all', label: 'Все MacBook' },
    { id: 'air', label: 'MacBook Air' },
    { id: 'pro', label: 'MacBook Pro' },
    { id: 'm4', label: 'Apple M4' },
    { id: 'm3', label: 'Apple M3' },
    { id: 'm2', label: 'Apple M2' },
    { id: 'm1', label: 'Apple M1' },
  ],
  samsung: [
    { id: 'all', label: 'Весь Samsung' },
    { id: 'galaxy s', label: 'Galaxy S-серия' },
    { id: 'fold', label: 'Galaxy Z Fold' },
    { id: 'flip', label: 'Galaxy Z Flip' },
    { id: 'galaxy a', label: 'Galaxy A-серия' },
  ],
};

export default function CategoryPage({
  products = [],
  categories = [],
  searchQuery,
  onSearchChange,
  onProductClick,
  loading,
}) {
  const { slug } = useParams();
  const [seriesFilter, setSeriesFilter] = useState('all');

  const category = getCategoryBySlug(slug, categories);

  useEffect(() => {
    setSeriesFilter('all');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [slug]);

  const categoryProducts = useMemo(() => {
    const base = getCategoryProducts(products, slug, categories);
    if (seriesFilter === 'all') return base;
    const q = seriesFilter.toLowerCase();
    return base.filter((p) => {
      const hay = [
        p.name,
        p.description,
        ...(p.variants?.models?.map((m) => `${m.label} ${m.chip || ''}`) || []),
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [products, slug, categories, seriesFilter]);

  if (!category) {
    return (
      <div className="page-enter page-top-offset container empty-state">
        <h2>Категория не найдена</h2>
        <p>Выберите раздел электроники из общего каталога TEXNO SHOP.</p>
        <Link to="/catalog" className="btn btn-primary" style={{ marginTop: 16 }}>
          Перейти в каталог
        </Link>
      </div>
    );
  }

  const seriesChips = SERIES_FILTERS[slug] || [];

  return (
    <div className="page-enter page-top-offset">
      <div className="container">
        <div className="breadcrumbs">
          <Link to="/">Главная</Link>
          <ChevronRight size={14} />
          <Link to="/catalog">Каталог</Link>
          <ChevronRight size={14} />
          <span>{category.name}</span>
        </div>

        <Link to="/catalog" className="back-link-btn">
          <ArrowLeft size={15} />
          Все категории
        </Link>

        <div className="category-hero-banner">
          <div>
            <span className="category-hero-kicker">Раздел · {category.group}</span>
            <h1>{category.name}</h1>
            <p>{category.tagline}</p>
          </div>
          {category.bannerImage && (
            <div className="category-hero-visual">
              <img src={category.bannerImage} alt={category.name} />
            </div>
          )}
        </div>

        {seriesChips.length > 0 && (
          <div className="series-filter-bar">
            {seriesChips.map((chip) => (
              <button
                key={chip.id}
                type="button"
                className={`category-btn ${seriesFilter === chip.id ? 'active' : ''}`}
                onClick={() => setSeriesFilter(chip.id)}
              >
                {chip.label}
              </button>
            ))}
          </div>
        )}
      </div>

      <Catalog
        products={categoryProducts}
        categories={categories}
        searchQuery={searchQuery}
        onSearchChange={onSearchChange}
        onProductClick={onProductClick}
        loading={loading}
        initialCategory="Все"
        title={null}
        subtitle={null}
        hideCategoryPills
      />
    </div>
  );
}
