import { useMemo } from 'react';
import Hero from '../components/Hero';
import CategoryGrid from '../components/CategoryGrid';
import TopProductOfWeek from '../components/TopProductOfWeek';
import NewArrivalsSection from '../components/NewArrivalsSection';
import SaleProducts from '../components/SaleProducts';
import IphoneReviewTeaser from '../components/IphoneReviewTeaser';
import BrandShowcaseSection from '../components/BrandShowcaseSection';
import PopularProducts from '../components/PopularProducts';
import About from '../components/About';

export default function HomePage({
  products = [],
  categories = [],
  onProductClick,
  onBuyNow,
}) {
  const topProduct = useMemo(
    () => products.find((p) => p.topOfWeek) || products.find((p) => p.id === 3) || products[0],
    [products]
  );

  const newArrivals = useMemo(
    () =>
      products
        .filter((p) => p.isNew && p.id !== topProduct?.id)
        .filter((p, idx, arr) => idx === 0 || p.categorySlug !== arr[idx - 1].categorySlug || idx < 6)
        .slice(0, 4),
    [products, topProduct]
  );

  // Отбираем хиты так, чтобы они не дублировали блок новинок на одном экране
  const hitItems = useMemo(() => {
    const usedIds = new Set(newArrivals.map((p) => p.id));
    if (topProduct) usedIds.add(topProduct.id);
    const hits = products.filter((p) => p.isHit && !usedIds.has(p.id));
    // Берём по 1 товару из разных категорий, чтобы на экране не было одинаковых ракурсов
    const seenCats = new Set();
    const diverse = [];
    for (const p of hits) {
      if (!seenCats.has(p.categorySlug)) {
        diverse.push(p);
        seenCats.add(p.categorySlug);
      }
      if (diverse.length >= 4) break;
    }
    return diverse.length > 0 ? diverse : hits.slice(0, 4);
  }, [products, newArrivals, topProduct]);

  const iphoneShowcase = useMemo(
    () =>
      products
        .filter((p) => p.categorySlug === 'apple-iphone' && p.id !== 3)
        .slice(0, 4),
    [products]
  );

  const macbookShowcase = useMemo(
    () => products.filter((p) => p.categorySlug === 'macbook').slice(0, 4),
    [products]
  );

  const samsungShowcase = useMemo(
    () => products.filter((p) => p.categorySlug === 'samsung').slice(0, 4),
    [products]
  );

  return (
    <div className="page-enter">
      <Hero />

      <CategoryGrid categories={categories} products={products} />

      <TopProductOfWeek product={topProduct} onBuyNow={onBuyNow} />

      <NewArrivalsSection
        title="Новинки электроники"
        subtitle="Свежие флагманские устройства Apple, Samsung, игровые консоли и акустика"
        items={newArrivals}
        linkTo="/catalog"
        linkLabel="Все новинки"
        variant="new"
        onProductClick={onProductClick}
        sectionClassName="showcase-band"
      />

      <NewArrivalsSection
        title="Хиты продаж"
        subtitle="Самые востребованные модели по версии покупателей TEXNO SHOP"
        items={hitItems}
        linkTo="/catalog"
        linkLabel="Смотреть все хиты"
        variant="hit"
        onProductClick={onProductClick}
      />

      <SaleProducts products={products} onProductClick={onProductClick} />

      <IphoneReviewTeaser />

      <BrandShowcaseSection
        title="Популярные Apple iPhone"
        subtitle="Вся линейка от iPhone 11 до iPhone 18 Pro Max (предварительные карты отмечены отдельно)"
        categorySlug="apple-iphone"
        icon="smartphone"
        items={iphoneShowcase}
        onProductClick={onProductClick}
        altBackground
      />

      <BrandShowcaseSection
        title="Ноутбуки MacBook Air и Pro"
        subtitle="Модели на чипах Apple Silicon M1, M2, M3 и M4 с выбором ОЗУ и SSD"
        categorySlug="macbook"
        icon="laptop"
        items={macbookShowcase}
        onProductClick={onProductClick}
      />

      <BrandShowcaseSection
        title="Смартфоны Samsung Galaxy"
        subtitle="Флагманы Galaxy S, складные Z Fold / Z Flip и сбалансированная A-серия"
        categorySlug="samsung"
        icon="samsung"
        items={samsungShowcase}
        onProductClick={onProductClick}
        altBackground
      />

      <PopularProducts products={products} onProductClick={onProductClick} />

      <About />
    </div>
  );
}
