import { useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import Catalog from '../components/Catalog';

export default function CatalogPage({
  products = [],
  categories = [],
  searchQuery,
  onSearchChange,
  onProductClick,
  loading,
}) {
  const [searchParams] = useSearchParams();
  const initialCat = searchParams.get('cat') || 'Все';

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <div className="page-enter page-top-offset">
      <div className="container breadcrumbs">
        <Link to="/">Главная</Link>
        <ChevronRight size={14} />
        <span>Каталог электроники</span>
        {initialCat !== 'Все' && (
          <>
            <ChevronRight size={14} />
            <span>{initialCat}</span>
          </>
        )}
      </div>

      <Catalog
        products={products}
        categories={categories}
        searchQuery={searchQuery}
        onSearchChange={onSearchChange}
        onProductClick={onProductClick}
        loading={loading}
        initialCategory={initialCat}
        title="Полный каталог электроники TEXNO SHOP"
        subtitle="19 категорий техники: от iPhone 11–18 и MacBook до игровых консолей и аксессуаров"
      />
    </div>
  );
}
