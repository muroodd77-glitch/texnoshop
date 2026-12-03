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
            <HeartIcon size={22} />
            Избранное
          </h2>
          <button className="icon-btn" onClick={onClose} aria-label="Закрыть">
            <X size={24} />
          </button>
        </div>

        {favoriteProducts.length === 0 ? (
          <div className="cart-empty">
            <HeartIcon size={64} strokeWidth={1} />
            <h3>Нет избранных товаров</h3>
            <p>Нажмите ♥ на карточке товара, чтобы добавить в избранное</p>
            <button className="btn btn-primary" onClick={onClose}>
              Перейти в каталог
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
                  onProductClick(p);
                }}
              />
            ))}
          </div>
        )}
      </div>
    </>
  );
}
