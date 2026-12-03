import Hero from '../components/Hero';
import TopProductOfWeek from '../components/TopProductOfWeek';
import IphoneReviewTeaser from '../components/IphoneReviewTeaser';
import PopularProducts from '../components/PopularProducts';
import SaleProducts from '../components/SaleProducts';
import Catalog from '../components/Catalog';
import About from '../components/About';

export default function HomePage({
  products,
  searchQuery,
  onSearchChange,
  onProductClick,
  loading,
}) {
  const topProduct = products.find((p) => p.topOfWeek) || products[0];

  return (
    <div className="page-enter">
      <Hero />
      <TopProductOfWeek product={topProduct} />
      <IphoneReviewTeaser />
      <PopularProducts products={products} onProductClick={onProductClick} />
      <SaleProducts products={products} onProductClick={onProductClick} />
      <Catalog
        products={products}
        searchQuery={searchQuery}
        onSearchChange={onSearchChange}
        onProductClick={onProductClick}
        loading={loading}
      />
      <About />
    </div>
  );
}
