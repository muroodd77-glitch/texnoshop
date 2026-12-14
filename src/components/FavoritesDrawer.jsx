import { X, Heart as HeartIcon } from 'lucide-react';
import { useFavorites } from '../context/FavoritesContext';
import defaultProducts from '../data/products';
import ProductCard from './ProductCard';

export default function FavoritesDrawer({ open, onClose, onProductClick, products }) {
  const { favorites } = useFavorites();
  const list = products || defaultProducts;
  const favoriteProducts = list.filter((p) => favorites.includes(p.id));

  return (
    <>
      {open && <div className="drawer-overlay" onClick={onClose} />}
      <div className={`cart-drawer ${open ? 'open' : ''}`}>
        <div className="drawer-header">
          <h2>
            <HeartIcon size={21} />
            Избранное
          </h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Закрыть">
            <X size={22} />
          </button>
        </div>

        {favoriteProducts.length === 0 ? (
          <div className="cart-empty">
            <HeartIcon size={60} strokeWidth={1.2} />
            <h3>В избранном пока пусто</h3>
            <p>Сохраняйте понравившиеся модели iPhone, MacBook, Samsung или консолей</p>
            <button type="button" className="btn btn-primary" onClick={onClose}>
              Перейти к технике
            </button>
          </div>
        ) : (
          <div className="favorites-grid" onClick={() => onClose()}>
            {favoriteProducts.map((product, index) => (
              <ProductCard
                key={product.id}
                product={product}
                index={index}
                onProductClick={(p) => {
                  onClose();
                  onProductClick?.(p);
                }}
              />
            ))}
          </div>
        )}
      </div>
    </>
  );
}
