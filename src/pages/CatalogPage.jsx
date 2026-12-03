import { useSearchParams, Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import Catalog from '../components/Catalog';

export default function CatalogPage({
  products,
  searchQuery,
  onSearchChange,
  onProductClick,
  loading,
}) {
  const [searchParams] = useSearchParams();
  const initialCat = searchParams.get('cat') || 'Все';

  return (
    <div className="page-enter page-top-offset">
      <div className="container breadcrumbs">
        <Link to="/">Главная</Link>
        <ChevronRight size={14} />
        <span>Каталог</span>
        {initialCat !== 'Все' && (
          <>
            <ChevronRight size={14} />
            <span>{initialCat}</span>
          </>
        )}
      </div>

      <Catalog
        products={products}
        searchQuery={searchQuery}
        onSearchChange={onSearchChange}
        onProductClick={onProductClick}
        loading={loading}
        initialCategory={initialCat}
        title="Полный каталог StyleShop"
        subtitle="Фильтруйте по категориям, выбирайте конфигурации и сравнивайте цены"
      />
    </div>
  );
}
