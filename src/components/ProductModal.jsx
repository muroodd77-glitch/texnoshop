import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Star,
  Heart,
  ShoppingCart,
  X,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Zap,
  AlertTriangle,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useFavorites } from '../context/FavoritesContext';
import { useToast } from '../context/ToastContext';
import ProductConfigurator from './ProductConfigurator';

export default function ProductModal({ product, onClose, onBuyNow }) {
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { toggleFavorite, isFavorite } = useFavorites();
  const { addToast } = useToast();
  const [activePhoto, setActivePhoto] = useState(0);

  useEffect(() => {
    setActivePhoto(0);
  }, [product?.id]);

  if (!product) return null;

  const gallery = product.images?.length > 0 ? product.images : [product.image];
  const discount =
    product.oldPrice && product.oldPrice > product.price
      ? Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100)
      : 0;
  const isUnconfirmed =
    product.availabilityStatus === 'unconfirmed' || product.isConfirmed === false;

  const formatPrice = (price) => new Intl.NumberFormat('ru-RU').format(price) + ' ₽';

  const handleAddToCart = () => {
    addToCart(product);
    addToast(`«${product.name}» добавлен в корзину`);
  };

  const handleBuyNowSimple = () => {
    addToCart(product);
    onClose();
    if (onBuyNow) onBuyNow(product);
  };

  const handleToggleFavorite = () => {
    toggleFavorite(product.id);
    if (isFavorite(product.id)) {
      addToast(`«${product.name}» удалён из избранного`, 'info');
    } else {
      addToast(`«${product.name}» добавлен в избранное`, 'success');
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal modal-wide" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose} aria-label="Закрыть">
          <X size={22} />
        </button>
        <div className="modal-body">
          <div className="modal-gallery">
            <div className="modal-image">
              <img src={gallery[activePhoto]} alt={product.name} />
              {discount > 0 && <span className="product-discount">-{discount}%</span>}
              {gallery.length > 1 && (
                <>
                  <button
                    type="button"
                    className="gallery-nav gallery-prev"
                    onClick={() => setActivePhoto((p) => (p - 1 + gallery.length) % gallery.length)}
                    aria-label="Назад"
                  >
                    <ChevronLeft size={19} />
                  </button>
                  <button
                    type="button"
                    className="gallery-nav gallery-next"
                    onClick={() => setActivePhoto((p) => (p + 1) % gallery.length)}
                    aria-label="Вперёд"
                  >
                    <ChevronRight size={19} />
                  </button>
                </>
              )}
            </div>
            {gallery.length > 1 && (
              <div className="modal-thumbs">
                {gallery.map((src, idx) => (
                  <button
                    key={idx}
                    type="button"
                    className={`modal-thumb ${idx === activePhoto ? 'active' : ''}`}
                    onClick={() => setActivePhoto(idx)}
                  >
                    <img src={src} alt={`${product.name} ${idx + 1}`} />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="modal-info">
            <div className="product-meta-top">
              <span className="product-category">
                {product.brand} · {product.category}
              </span>
              <span
                className={`status-pill ${
                  isUnconfirmed ? 'unconfirmed' : product.stock > 0 ? 'in_stock' : 'preorder'
                }`}
              >
                {isUnconfirmed
                  ? 'Предварительно'
                  : product.stock > 0
                  ? `В наличии (${product.stock} демо)`
                  : 'Под заказ'}
              </span>
            </div>

            <h2 className="modal-title">{product.name}</h2>

            <div className="product-rating">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  size={15}
                  fill={i < Math.floor(product.rating) ? '#f59e0b' : 'none'}
                  stroke={i < Math.floor(product.rating) ? '#f59e0b' : '#cbd5e1'}
                />
              ))}
              <span className="rating-text">
                {product.rating} ({product.reviews} демо-отзывов)
              </span>
            </div>

            <p className="modal-description">{product.description}</p>

            {product.isConfigurable ? (
              <ProductConfigurator
                product={product}
                compact
                onBuyNow={(cfg) => {
                  onClose();
                  onBuyNow?.(cfg);
                }}
              />
            ) : (
              <>
                {isUnconfirmed && (
                  <div className="unconfirmed-notice">
                    <AlertTriangle size={16} />
                    <span>Позиция ожидается; характеристики и наличие не подтверждены.</span>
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
                  <button type="button" className="btn btn-primary" onClick={handleAddToCart}>
                    <ShoppingCart size={18} />
                    В корзину
                  </button>
                  {onBuyNow && (
                    <button type="button" className="btn btn-dark" onClick={handleBuyNowSimple}>
                      <Zap size={17} />
                      Купить сейчас
                    </button>
                  )}
                  <button
                    type="button"
                    className={`btn btn-outline ${isFavorite(product.id) ? 'favorited' : ''}`}
                    onClick={handleToggleFavorite}
                  >
                    <Heart size={18} fill={isFavorite(product.id) ? 'currentColor' : 'none'} />
                  </button>
                </div>
              </>
            )}

            <button
              type="button"
              className="modal-fullpage-link"
              onClick={() => {
                onClose();
                navigate(`/product/${product.id}`);
              }}
            >
              <span>Открыть полную страницу товара, характеристики и отзывы</span>
              <ExternalLink size={15} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
