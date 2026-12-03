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
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useFavorites } from '../context/FavoritesContext';
import { useToast } from '../context/ToastContext';
import IphoneConfigurator from '../components/IphoneConfigurator';
import ProductCard from '../components/ProductCard';

export default function ProductPage({ products, onProductClick }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { toggleFavorite, isFavorite } = useFavorites();
  const { addToast } = useToast();

  const product = products.find((p) => String(p.id) === String(id));
  const [activePhoto, setActivePhoto] = useState(0);

  useEffect(() => {
    setActivePhoto(0);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [id]);

  if (!product) {
    return (
      <div className="page-enter page-top-offset container empty-state">
        <h2>Товар не найден</h2>
        <p>Возможно, он был удалён или перемещён.</p>
        <Link to="/catalog" className="btn btn-primary" style={{ marginTop: 16 }}>
          Вернуться в каталог
        </Link>
      </div>
    );
  }

  const gallery = product.images && product.images.length > 0 ? product.images : [product.image];
  const discount = product.oldPrice
    ? Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100)
    : 0;
  const related = products
    .filter((p) => p.category === product.category && p.id !== product.id)
    .slice(0, 4);

  const formatPrice = (val) => `${new Intl.NumberFormat('ru-RU').format(val)} ₽`;

  return (
    <div className="page-enter page-top-offset">
      <div className="container">
        <div className="breadcrumbs">
          <Link to="/">Главная</Link>
          <ChevronRight size={14} />
          <Link to="/catalog">Каталог</Link>
          <ChevronRight size={14} />
          <Link to={`/catalog?cat=${encodeURIComponent(product.category)}`}>
            {product.category}
          </Link>
          <ChevronRight size={14} />
          <span>{product.name}</span>
        </div>

        <button className="back-link-btn" onClick={() => navigate(-1)}>
          <ArrowLeft size={16} />
          Назад
        </button>

        <div className="product-page-grid">
          {/* Галерея из нескольких фото */}
          <div className="product-page-gallery">
            <div className="product-page-main-img">
              <img src={gallery[activePhoto]} alt={product.name} />
              {discount > 0 && <span className="product-discount">-{discount}%</span>}
              {gallery.length > 1 && (
                <>
                  <button
                    className="gallery-nav gallery-prev"
                    onClick={() => setActivePhoto((p) => (p - 1 + gallery.length) % gallery.length)}
                    aria-label="Предыдущее фото"
                  >
                    <ChevronLeft size={22} />
                  </button>
                  <button
                    className="gallery-nav gallery-next"
                    onClick={() => setActivePhoto((p) => (p + 1) % gallery.length)}
                    aria-label="Следующее фото"
                  >
                    <ChevronRight size={22} />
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

          {/* Информация и конфигурация */}
          <div className="product-page-info">
            <div className="product-page-top-meta">
              <span className="product-category">{product.brand || product.category}</span>
              <div className="product-rating" style={{ marginBottom: 0 }}>
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    size={16}
                    fill={i < Math.floor(product.rating) ? '#f59e0b' : 'none'}
                    stroke={i < Math.floor(product.rating) ? '#f59e0b' : '#d1d5db'}
                  />
                ))}
                <span className="rating-text">
                  {product.rating} ({product.reviews} отзывов)
                </span>
              </div>
            </div>

            <h1 className="product-page-title">{product.name}</h1>
            <p className="product-page-desc">{product.description}</p>

            {product.isConfigurable ? (
              <IphoneConfigurator product={product} />
            ) : (
              <div className="product-page-buy-box">
                <div className="modal-price-section">
                  <span className="product-price large">{formatPrice(product.price)}</span>
                  {product.oldPrice && (
                    <span className="product-old-price large">{formatPrice(product.oldPrice)}</span>
                  )}
                  {discount > 0 && (
                    <span className="modal-savings">
                      Экономия {formatPrice(product.oldPrice - product.price)}
                    </span>
                  )}
                </div>

                <div className="modal-actions">
                  <button
                    className="btn btn-primary btn-lg"
                    onClick={() => {
                      addToCart(product);
                      addToast(`«${product.name}» добавлен в корзину`);
                    }}
                  >
                    <ShoppingCart size={20} />
                    Добавить в корзину
                  </button>
                  <button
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
                  >
                    <Heart size={20} fill={isFavorite(product.id) ? 'currentColor' : 'none'} />
                    {isFavorite(product.id) ? 'В избранном' : 'В избранное'}
                  </button>
                </div>
              </div>
            )}

            {/* Характеристики */}
            {product.specs && product.specs.length > 0 && (
              <div className="product-specs-box">
                <h3>Ключевые характеристики</h3>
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
              <div><Truck size={18} /> <span>Быстрая доставка по России от 1 дня</span></div>
              <div><ShieldCheck size={18} /> <span>Официальная гарантия 12 месяцев</span></div>
              <div><Check size={18} /> <span>100% оригинальная продукция</span></div>
            </div>
          </div>
        </div>

        {related.length > 0 && (
          <div className="related-section">
            <h2 className="section-title" style={{ marginBottom: 28 }}>Похожие товары</h2>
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
