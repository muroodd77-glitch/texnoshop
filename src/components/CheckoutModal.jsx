import { useState, useEffect } from 'react';
import { X, CheckCircle, ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { createOrder } from '../services/catalogService';
import { getTelegramWebApp, notifyBotOrder, triggerHaptic } from '../utils/telegram';

export default function CheckoutModal({ open, onClose, onOrderCreated }) {
  const { cartItems, totalPrice, clearCart } = useCart();
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    comment: '',
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (!open) return;
    const tgUser = getTelegramWebApp()?.initDataUnsafe?.user;
    if (tgUser && !form.name) {
      const fullName = [tgUser.first_name, tgUser.last_name].filter(Boolean).join(' ');
      if (fullName) {
        setForm((prev) => ({ ...prev, name: fullName }));
      }
    }
  }, [open]);

  const formatPrice = (price) => new Intl.NumberFormat('ru-RU').format(price) + ' ₽';

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Введите имя получателя';
    if (!form.email.trim()) errs.email = 'Введите email для чека';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
      errs.email = 'Некорректный email';
    if (!form.phone.trim()) errs.phone = 'Введите номер телефона';
    else if (!/^[\d\s+\-()]{7,}$/.test(form.phone))
      errs.phone = 'Некорректный номер телефона';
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

    setSubmitting(true);
    const tgUser = getTelegramWebApp()?.initDataUnsafe?.user;

    const { order } = await createOrder({
      customerName: form.name.trim(),
      customerEmail: form.email.trim(),
      customerPhone: form.phone.trim(),
      shippingAddress: form.address.trim(),
      comment: form.comment.trim(),
      totalPrice,
      items: cartItems,
      telegramUserId: tgUser?.id || null,
      telegramUsername: tgUser?.username || null,
    });

    await notifyBotOrder({
      orderId: order.id,
      customerName: form.name.trim(),
      customerPhone: form.phone.trim(),
      shippingAddress: form.address.trim(),
      items: cartItems,
      totalPrice,
    });

    onOrderCreated?.(order);
    triggerHaptic('heavy');
    setSubmitting(false);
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
          <X size={22} />
        </button>

        {success ? (
          <div className="checkout-success">
            <CheckCircle size={72} strokeWidth={1.5} />
            <h2>Заказ оформлен в TEXNO SHOP!</h2>
            <p>
              Спасибо, <strong>{form.name}</strong>! Заказ зафиксирован (демо-оформление) для{' '}
              <strong>{form.email}</strong>.
            </p>
            <p className="checkout-note">
              Заказ сохранён для обработки и отображения в Админ-панели, а при запуске из Telegram
              Mini App отправляется уведомление в бот.
            </p>
            <button type="button" className="btn btn-primary btn-lg" onClick={handleClose}>
              Вернуться в магазин
            </button>
          </div>
        ) : (
          <>
            <div className="checkout-header">
              <ShoppingBag size={23} />
              <h2>Оформление заказа · TEXNO SHOP</h2>
            </div>

            <div className="checkout-summary">
              <h3>Состав заказа ({cartItems.length} поз.)</h3>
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
                <span>Итого к оплате (демо):</span>
                <strong>{formatPrice(totalPrice)}</strong>
              </div>
            </div>

            <form className="checkout-form" onSubmit={handleSubmit}>
              <div className={`form-group ${errors.name ? 'error' : ''}`}>
                <label htmlFor="checkout-name">Имя *</label>
                <input
                  id="checkout-name"
                  name="name"
                  type="text"
                  placeholder="Алексей Смирнов"
                  value={form.name}
                  onChange={handleChange}
                />
                {errors.name && <span className="form-error">{errors.name}</span>}
              </div>

              <div className={`form-group ${errors.email ? 'error' : ''}`}>
                <label htmlFor="checkout-email">Email *</label>
                <input
                  id="checkout-email"
                  name="email"
                  type="email"
                  placeholder="client@texnoshop.ru"
                  value={form.email}
                  onChange={handleChange}
                />
                {errors.email && <span className="form-error">{errors.email}</span>}
              </div>

              <div className={`form-group ${errors.phone ? 'error' : ''}`}>
                <label htmlFor="checkout-phone">Телефон *</label>
                <input
                  id="checkout-phone"
                  name="phone"
                  type="tel"
                  placeholder="+7 (999) 123-45-67"
                  value={form.phone}
                  onChange={handleChange}
                />
                {errors.phone && <span className="form-error">{errors.phone}</span>}
              </div>

              <div className={`form-group ${errors.address ? 'error' : ''}`}>
                <label htmlFor="checkout-address">Адрес доставки *</label>
                <input
                  id="checkout-address"
                  name="address"
                  type="text"
                  placeholder="г. Москва, ул. Тверская, д. 12, кв. 5"
                  value={form.address}
                  onChange={handleChange}
                />
                {errors.address && <span className="form-error">{errors.address}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="checkout-comment">Комментарий к заказу</label>
                <textarea
                  id="checkout-comment"
                  name="comment"
                  placeholder="Время доставки или пожелания по комплектации..."
                  value={form.comment}
                  onChange={handleChange}
                  rows={2}
                />
              </div>

              <button
                type="submit"
                disabled={submitting || cartItems.length === 0}
                className="btn btn-primary btn-lg full-width"
              >
                {submitting
                  ? 'Отправка заказа...'
                  : `Подтвердить заказ — ${formatPrice(totalPrice)}`}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
