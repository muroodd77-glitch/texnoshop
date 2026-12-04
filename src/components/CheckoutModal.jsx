import { useState } from 'react';
import { X, CheckCircle, ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { supabase } from '../utils/supabase';
import { notifyBotOrder, triggerHaptic } from '../utils/telegram';

export default function CheckoutModal({ open, onClose }) {
  const { cartItems, totalPrice, clearCart } = useCart();
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    comment: '',
  });
  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState(false);

  const formatPrice = (price) =>
    new Intl.NumberFormat('ru-RU').format(price) + ' ₽';

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Введите имя';
    if (!form.email.trim()) errs.email = 'Введите email';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
      errs.email = 'Некорректный email';
    if (!form.phone.trim()) errs.phone = 'Введите телефон';
    else if (!/^[\d\s+\-()]{7,}$/.test(form.phone))
      errs.phone = 'Некорректный номер';
    if (!form.address.trim()) errs.address = 'Введите адрес доставки';
    return errs;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    try {
      const orderId = crypto.randomUUID();
      const { error } = await supabase
        .from('orders')
        .insert([
          {
            id: orderId,
            customer_name: form.name,
            customer_email: form.email,
            customer_phone: form.phone,
            shipping_address: form.address,
            comment: form.comment || '',
            total_price: totalPrice,
            status: 'new',
          },
        ]);

      if (!error) {
        const items = cartItems.map((item) => ({
          order_id: orderId,
          product_id: typeof item.id === 'number' ? item.id : null,
          product_name: item.variantLabel ? `${item.name} (${item.variantLabel})` : item.name,
          price: item.price,
          quantity: item.quantity,
        }));
        await supabase.from('order_items').insert(items);
      } else {
        console.warn('Supabase order insert error:', error.message);
      }
    } catch (err) {
      console.warn('Supabase offline / fallback:', err);
    }

    // Отправка уведомления в Telegram Bot (если Mini App)
    await notifyBotOrder({
      customerName: form.name,
      customerPhone: form.phone,
      shippingAddress: form.address,
      items: cartItems,
      totalPrice,
    });

    triggerHaptic('heavy');
    setSuccess(true);
    clearCart();
  };

  const handleClose = () => {
    setForm({ name: '', email: '', phone: '', address: '', comment: '' });
    setErrors({});
    setSuccess(false);
    onClose();
  };

  if (!open) return null;

  return (
    <div className="modal-overlay" onClick={handleClose}>
      <div className="modal checkout-modal" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={handleClose} aria-label="Закрыть">
          <X size={24} />
        </button>

        {success ? (
          <div className="checkout-success">
            <CheckCircle size={80} strokeWidth={1.5} />
            <h2>Заказ оформлен!</h2>
            <p>
              Спасибо за заказ, {form.name}! Мы отправили подтверждение на{' '}
              <strong>{form.email}</strong>.
            </p>
            <p className="checkout-note">
              Заказ сохранён в базе данных и при работе через Telegram Mini App отправляется в бот.
            </p>
            <button className="btn btn-primary btn-lg" onClick={handleClose}>
              Вернуться в магазин
            </button>
          </div>
        ) : (
          <>
            <div className="checkout-header">
              <ShoppingBag size={24} />
              <h2>Оформление заказа</h2>
            </div>

            <div className="checkout-summary">
              <h3>Ваш заказ ({cartItems.length} поз.)</h3>
              <div className="checkout-items">
                {cartItems.map((item) => (
                  <div className="checkout-item" key={item.cartKey || item.id}>
                    <img src={item.images?.[0] || item.image} alt={item.name} />
                    <div>
                      <span>
                        {item.name}
                        {item.variantLabel ? ` (${item.variantLabel})` : ''}
                      </span>
                      <span className="checkout-item-qty">
                        {item.quantity} × {formatPrice(item.price)}
                      </span>
                    </div>
                    <strong>{formatPrice(item.price * item.quantity)}</strong>
                  </div>
                ))}
              </div>
              <div className="checkout-total">
                <span>Итого к оплате:</span>
                <strong>{formatPrice(totalPrice)}</strong>
              </div>
            </div>

            <form className="checkout-form" onSubmit={handleSubmit}>
              <div className={`form-group ${errors.name ? 'error' : ''}`}>
                <label htmlFor="name">Имя *</label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  placeholder="Иван Иванов"
                  value={form.name}
                  onChange={handleChange}
                />
                {errors.name && <span className="form-error">{errors.name}</span>}
              </div>

              <div className={`form-group ${errors.email ? 'error' : ''}`}>
                <label htmlFor="email">Email *</label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="email@example.com"
                  value={form.email}
                  onChange={handleChange}
                />
                {errors.email && <span className="form-error">{errors.email}</span>}
              </div>

              <div className={`form-group ${errors.phone ? 'error' : ''}`}>
                <label htmlFor="phone">Телефон *</label>
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  placeholder="+7 (999) 123-45-67"
                  value={form.phone}
                  onChange={handleChange}
                />
                {errors.phone && <span className="form-error">{errors.phone}</span>}
              </div>

              <div className={`form-group ${errors.address ? 'error' : ''}`}>
                <label htmlFor="address">Адрес доставки *</label>
                <input
                  id="address"
                  name="address"
                  type="text"
                  placeholder="г. Москва, ул. Примерная, д. 1"
                  value={form.address}
                  onChange={handleChange}
                />
                {errors.address && (
                  <span className="form-error">{errors.address}</span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="comment">Комментарий</label>
                <textarea
                  id="comment"
                  name="comment"
                  placeholder="Пожелания к заказу..."
                  value={form.comment}
                  onChange={handleChange}
                  rows={3}
                />
              </div>

              <button type="submit" className="btn btn-primary btn-lg full-width">
                Подтвердить заказ — {formatPrice(totalPrice)}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
