import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Star,
  Heart,
  ShoppingCart,
  Eye,
  ChevronLeft,
  ChevronRight,
  Flame,
  Sliders,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useFavorites } from '../context/FavoritesContext';
import { useToast } from '../context/ToastContext';
import { triggerHaptic } from '../utils/telegram';

export default function ProductCard({ product, onProductClick, index = 0 }) {
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { toggleFavorite, isFavorite } = useFavorites();
  const { addToast } = useToast();

  const gallery = product.images && product.images.length > 0 ? product.images : [product.image];
  const [imgIndex, setImgIndex] = useState(0);

  const discount = product.oldPrice
    ? Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100)
    : 0;

  const isUnconfirmed =
    product.availabilityStatus === 'unconfirmed' || product.isConfirmed === false;

  const handleAddToCart = (e) => {
    e.stopPropagation();
    if (product.isConfigurable) {
      navigate(`/product/${product.id}`);
      return;
    }
    addToCart(product);
    triggerHaptic('light');
    addToast(`«${product.name}» добавлен в корзину`);
  };

  const handleToggleFavorite = (e) => {
    e.stopPropagation();
    toggleFavorite(product.id);
    triggerHaptic('light');
    if (isFavorite(product.id)) {
      addToast(`«${product.name}» удалён из избранного`, 'info');
    } else {
      addToast(`«${product.name}» добавлен в избранное`, 'success');
    }
  };

  const prevImg = (e) => {
    e.stopPropagation();
    setImgIndex((prev) => (prev - 1 + gallery.length) % gallery.length);
  };

  const nextImg = (e) => {
    e.stopPropagation();
    setImgIndex((prev) => (prev + 1) % gallery.length);
  };

  const formatPrice = (price) => new Intl.NumberFormat('ru-RU').format(price) + ' ₽';

  return (
    <div
      className="product-card animate-in"
      style={{ animationDelay: `${Math.min(index, 8) * 0.04}s` }}
      onClick={() => navigate(`/product/${product.id}`)}
    >
      <div className="product-image-wrapper">
        <img src={gallery[imgIndex]} alt={product.name} loading="lazy" />

        <div className="product-badges-left">
          {product.topOfWeek && (
            <span className="product-top-badge">
              <Flame size={11} /> Топ недели
            </span>
          )}
          {isUnconfirmed ? (
            <span className="product-warn-badge">Не подтверждено</span>
          ) : (
            product.isNew && <span className="product-new-badge">Новинка</span>
          )}
          {discount > 0 && <span className="product-discount">-{discount}%</span>}
        </div>

        {gallery.length > 1 && (
          <>
            <button
              type="button"
              className="card-img-arrow card-img-prev"
              onClick={prevImg}
              aria-label="Предыдущее фото"
            >
              <ChevronLeft size={15} />
            </button>
            <button
              type="button"
              className="card-img-arrow card-img-next"
              onClick={nextImg}
              aria-label="Следующее фото"
            >
              <ChevronRight size={15} />
            </button>
            <div className="card-img-dots">
              {gallery.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  className={`card-img-dot ${idx === imgIndex ? 'active' : ''}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    setImgIndex(idx);
                  }}
                  aria-label={`Фото ${idx + 1}`}
                />
              ))}
            </div>
          </>
        )}

        <div className="product-actions-overlay">
          <button
            type="button"
            className="product-action-btn"
            onClick={(e) => {
              e.stopPropagation();
              onProductClick?.(product);
            }}
            aria-label="Быстрый просмотр"
            title="Быстрый просмотр"
          >
            <Eye size={17} />
          </button>
        </div>

        <button
          type="button"
          className={`product-fav-btn ${isFavorite(product.id) ? 'active' : ''}`}
          onClick={handleToggleFavorite}
          aria-label="В избранное"
        >
          <Heart size={16} fill={isFavorite(product.id) ? 'currentColor' : 'none'} />
        </button>
      </div>

      <div className="product-info">
        <div className="product-meta-top">
          <span className="product-category">
            {product.brand || product.category}
          </span>
          <span
            className={`status-pill ${
              isUnconfirmed
                ? 'unconfirmed'
                : product.stock > 0
                ? 'in_stock'
                : 'preorder'
            }`}
          >
            {isUnconfirmed
              ? 'Предв.'
              : product.stock > 0
              ? `В наличии (${product.stock} демо)`
              : 'Под заказ'}
          </span>
        </div>

        <h3 className="product-name">{product.name}</h3>

        {product.isConfigurable && (
          <div className="product-config-hint">
            <Sliders size={12} />
            <span>Выбор модели и памяти</span>
          </div>
        )}

        <div className="product-card-footer">
          <div className="product-rating">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star
                key={i}
                size={13}
                fill={i < Math.floor(product.rating) ? '#f59e0b' : 'none'}
                stroke={i < Math.floor(product.rating) ? '#f59e0b' : '#cbd5e1'}
              />
            ))}
            <span className="rating-text">
              {product.rating} ({product.reviews} демо)
            </span>
          </div>

          <div className="product-price-row">
            <div className="product-prices">
              <span className="product-price">
                {product.isConfigurable ? `от ${formatPrice(product.price)}` : formatPrice(product.price)}
              </span>
              {product.oldPrice && product.oldPrice > product.price && (
                <span className="product-old-price">{formatPrice(product.oldPrice)}</span>
              )}
            </div>
            <button
              type="button"
              className="btn-add-cart"
              onClick={handleAddToCart}
              aria-label={product.isConfigurable ? 'Выбрать комплектацию' : 'Добавить в корзину'}
              title={product.isConfigurable ? 'Выбрать комплектацию' : 'Добавить в корзину'}
            >
              {product.isConfigurable ? <Sliders size={16} /> : <ShoppingCart size={17} />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
