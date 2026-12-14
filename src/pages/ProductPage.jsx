import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ChevronRight,
  ChevronLeft,
  Star,
  Heart,
  ShoppingCart,
  ShieldCheck,
  Truck,
  Check,
  ArrowLeft,
  Zap,
  AlertTriangle,
  MessageSquare,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useFavorites } from '../context/FavoritesContext';
import { useToast } from '../context/ToastContext';
import ProductConfigurator from '../components/ProductConfigurator';
import ProductCard from '../components/ProductCard';
import { getProductByIdOrSlug } from '../services/catalogService';

export default function ProductPage({ products = [], onProductClick, onBuyNow }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { toggleFavorite, isFavorite } = useFavorites();
  const { addToast } = useToast();

  const product = getProductByIdOrSlug(products, id);
  const [activePhoto, setActivePhoto] = useState(0);

  useEffect(() => {
    setActivePhoto(0);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [id]);

  if (!product) {
    return (
      <div className="page-enter page-top-offset container empty-state">
        <h2>Товар не найден</h2>
        <p>Возможно, позиция была удалена или перемещена в админ-панели.</p>
        <Link to="/catalog" className="btn btn-primary" style={{ marginTop: 16 }}>
          Вернуться в каталог
        </Link>
      </div>
    );
  }

  const gallery = product.images?.length > 0 ? product.images : [product.image];
  const discount =
    product.oldPrice && product.oldPrice > product.price
      ? Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100)
      : 0;
  const isUnconfirmed =
    product.availabilityStatus === 'unconfirmed' || product.isConfirmed === false;

  const related = products
    .filter((p) => p.categorySlug === product.categorySlug && p.id !== product.id)
    .slice(0, 4);

  const formatPrice = (val) => `${new Intl.NumberFormat('ru-RU').format(val)} ₽`;

  const handleBuyNowSimple = () => {
    addToCart(product);
    if (onBuyNow) {
      onBuyNow(product);
    } else {
      addToast(`«${product.name}» добавлен в корзину`);
    }
  };

  return (
    <div className="page-enter page-top-offset">
      <div className="container">
        <div className="breadcrumbs">
          <Link to="/">Главная</Link>
          <ChevronRight size={14} />
          <Link to="/catalog">Каталог</Link>
          <ChevronRight size={14} />
          <Link
            to={
              product.categorySlug
                ? `/category/${product.categorySlug}`
                : `/catalog?cat=${encodeURIComponent(product.category)}`
            }
          >
            {product.category}
          </Link>
          <ChevronRight size={14} />
          <span>{product.name}</span>
        </div>

        <button type="button" className="back-link-btn" onClick={() => navigate(-1)}>
          <ArrowLeft size={16} />
          Назад
        </button>

        <div className="product-page-grid">
          <div className="product-page-gallery">
            <div className="product-page-main-img">
              <img src={gallery[activePhoto]} alt={product.name} />
              {discount > 0 && <span className="product-discount">-{discount}%</span>}
              {gallery.length > 1 && (
                <>
                  <button
                    type="button"
                    className="gallery-nav gallery-prev"
                    onClick={() => setActivePhoto((p) => (p - 1 + gallery.length) % gallery.length)}
                    aria-label="Предыдущее фото"
                  >
                    <ChevronLeft size={21} />
                  </button>
                  <button
                    type="button"
                    className="gallery-nav gallery-next"
                    onClick={() => setActivePhoto((p) => (p + 1) % gallery.length)}
                    aria-label="Следующее фото"
                  >
                    <ChevronRight size={21} />
                  </button>
                </>
              )}
            </div>

            {gallery.length > 1 && (
              <div className="product-page-thumbs">
                {gallery.map((src, idx) => (
                  <button
                    key={idx}
                    type="button"
                    className={`product-page-thumb ${idx === activePhoto ? 'active' : ''}`}
                    onClick={() => setActivePhoto(idx)}
                  >
                    <img src={src} alt={`${product.name} фото ${idx + 1}`} />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="product-page-info">
            <div className="product-page-top-meta">
              <div>
                <span className="product-category">
                  {product.brand || product.category}
                </span>
                {product.sku && (
                  <span className="product-sku-label" style={{ marginLeft: 10 }}>
                    Арт. {product.sku}
                  </span>
                )}
              </div>

              <span
                className={`status-pill ${
                  isUnconfirmed ? 'unconfirmed' : product.stock > 0 ? 'in_stock' : 'preorder'
                }`}
              >
                {isUnconfirmed
                  ? 'Предварительно · Не подтверждено'
                  : product.stock > 0
                  ? `В наличии (демо: ${product.stock} шт.)`
                  : 'Под заказ'}
              </span>
            </div>

            <h1 className="product-page-title">{product.name}</h1>

            <div className="product-rating" style={{ marginBottom: 14 }}>
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  size={16}
                  fill={i < Math.floor(product.rating) ? '#f59e0b' : 'none'}
                  stroke={i < Math.floor(product.rating) ? '#f59e0b' : '#cbd5e1'}
                />
              ))}
              <span className="rating-text">
                {product.rating} · {product.reviews} отзывов (демо-показатели)
              </span>
            </div>

            <p className="product-page-desc">{product.description}</p>

            {product.isConfigurable ? (
              <ProductConfigurator product={product} onBuyNow={onBuyNow} />
            ) : (
              <div className="product-page-buy-box">
                {isUnconfirmed && (
                  <div className="unconfirmed-notice">
                    <AlertTriangle size={16} />
                    <span>Модель в предварительном статусе; цена и остатки ориентировочные.</span>
                  </div>
                )}

                <div className="modal-price-section">
                  <span className="product-price large">{formatPrice(product.price)}</span>
                  {product.oldPrice && product.oldPrice > product.price && (
                    <span className="product-old-price large">
                      {formatPrice(product.oldPrice)}
                    </span>
                  )}
                  {discount > 0 && (
                    <span className="modal-savings">
                      Экономия {formatPrice(product.oldPrice - product.price)}
                    </span>
                  )}
                </div>

                <div className="modal-actions">
                  <button
                    type="button"
                    className="btn btn-primary btn-lg"
                    onClick={() => {
                      addToCart(product);
                      addToast(`«${product.name}» добавлен в корзину`);
                    }}
                  >
                    <ShoppingCart size={19} />
                    Добавить в корзину
                  </button>
                  <button
                    type="button"
                    className="btn btn-dark btn-lg"
                    onClick={handleBuyNowSimple}
                  >
                    <Zap size={18} />
                    Купить сейчас
                  </button>
                  <button
                    type="button"
                    className={`btn btn-outline btn-lg ${isFavorite(product.id) ? 'favorited' : ''}`}
                    onClick={() => {
                      toggleFavorite(product.id);
                      addToast(
                        isFavorite(product.id)
                          ? `«${product.name}» удалён из избранного`
                          : `«${product.name}» добавлен в избранное`,
                        isFavorite(product.id) ? 'info' : 'success'
                      );
                    }}
                    aria-label="Избранное"
                  >
                    <Heart size={19} fill={isFavorite(product.id) ? 'currentColor' : 'none'} />
                  </button>
                </div>
              </div>
            )}

            {product.specs && product.specs.length > 0 && (
              <div className="product-specs-box">
                <h3>Подробные характеристики</h3>
                <div className="specs-list">
                  {product.specs.map((spec, idx) => (
                    <div className="spec-row" key={idx}>
                      <span>{spec.label}</span>
                      <strong>{spec.value}</strong>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="product-guarantees">
              <div><Truck size={18} /> <span>Экспресс-доставка по Москве и отправка СДЭК по РФ</span></div>
              <div><ShieldCheck size={18} /> <span>Гарантия TEXNO SHOP 12 месяцев и проверка при получении</span></div>
              <div><Check size={18} /> <span>Сохранение выбранной конфигурации в корзине Telegram Mini App</span></div>
            </div>
          </div>
        </div>

        <div className="product-reviews-demo">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
            <h2 style={{ fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: 8 }}>
              <MessageSquare size={20} color="var(--primary)" />
              Отзывы и рейтинг (демонстрационный блок)
            </h2>
            <span className="status-pill preorder">Демо-данные витрины</span>
          </div>
          <p style={{ fontSize: '.86rem', color: 'var(--text-secondary)', marginTop: 6 }}>
            Реальные отзывы покупателей будут подключены к базе Supabase на следующем этапе. Ниже показан макет карточек отзывов для этой категории.
          </p>
          <div className="demo-reviews-grid">
            <div className="demo-review-card">
              <strong>Пример отзыва · Проверка комплектации</strong>
              <p>«Заказывал {product.name} через Telegram Mini App. Удобно, что конфигурация памяти сразу сохраняется в корзине и уходит в заказ.»</p>
            </div>
            <div className="demo-review-card">
              <strong>Пример отзыва · Доставка TEXNO SHOP</strong>
              <p>«Проверили серийный номер перед оплатой, всё аккуратно упаковано. В админке сразу обновился статус заказа.»</p>
            </div>
          </div>
        </div>

        {related.length > 0 && (
          <div className="related-section">
            <h2 className="section-title" style={{ marginBottom: 24 }}>
              Похожие модели в разделе «{product.category}»
            </h2>
            <div className="products-grid">
              {related.map((item, idx) => (
                <ProductCard
                  key={item.id}
                  product={item}
                  index={idx}
                  onProductClick={onProductClick}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
