import { X, Minus, Plus, Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import { useCart } from '../context/CartContext';

export default function CartDrawer({ open, onClose, onCheckout }) {
  const { cartItems, removeFromCart, updateQuantity, clearCart, totalPrice } = useCart();

  const formatPrice = (price) =>
    new Intl.NumberFormat('ru-RU').format(price) + ' ₽';

  return (
    <>
      {open && <div className="drawer-overlay" onClick={onClose} />}
      <div className={`cart-drawer ${open ? 'open' : ''}`}>
        <div className="drawer-header">
          <h2>
            <ShoppingBag size={22} />
            Корзина
          </h2>
          <button className="icon-btn" onClick={onClose} aria-label="Закрыть">
            <X size={24} />
          </button>
        </div>

        {cartItems.length === 0 ? (
          <div className="cart-empty">
            <ShoppingBag size={64} strokeWidth={1} />
            <h3>Корзина пуста</h3>
            <p>Добавьте товары из каталога или выберите конфигурацию iPhone</p>
            <button className="btn btn-primary" onClick={onClose}>
              Перейти в каталог
            </button>
          </div>
        ) : (
          <>
            <div className="cart-items">
              {cartItems.map((item) => {
                const key = item.cartKey || item.id;
                return (
                  <div className="cart-item" key={key}>
                    <img
                      src={item.images?.[0] || item.image}
                      alt={item.name}
                      className="cart-item-image"
                    />
                    <div className="cart-item-info">
                      <h4>{item.name}</h4>
                      {item.variantLabel && (
                        <div className="cart-item-variant">{item.variantLabel}</div>
                      )}
                      <span className="cart-item-price">
                        {formatPrice(item.price)}
                      </span>
                      <div className="quantity-controls">
                        <button
                          onClick={() => updateQuantity(key, item.quantity - 1)}
                          aria-label="Уменьшить"
                        >
                          <Minus size={14} />
                        </button>
                        <span>{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(key, item.quantity + 1)}
                          aria-label="Увеличить"
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                    </div>
                    <div className="cart-item-right">
                      <span className="cart-item-total">
                        {formatPrice(item.price * item.quantity)}
                      </span>
                      <button
                        className="cart-item-remove"
                        onClick={() => removeFromCart(key)}
                        aria-label="Удалить"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="cart-footer">
              <button className="btn btn-ghost btn-sm" onClick={clearCart}>
                <Trash2 size={16} />
                Очистить корзину
              </button>
              <div className="cart-total">
                <span>Итого:</span>
                <strong>{formatPrice(totalPrice)}</strong>
              </div>
              <button className="btn btn-primary btn-lg full-width" onClick={onCheckout}>
                Оформить заказ
                <ArrowRight size={20} />
              </button>
            </div>
          </>
        )}
      </div>
    </>
  );
}
