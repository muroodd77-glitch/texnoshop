import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Shield,
  Package,
  FolderTree,
  ShoppingBag,
  Database,
  Plus,
  Pencil,
  Trash2,
  Upload,
  Check,
  X,
  RotateCcw,
  ExternalLink,
  Search,
  Lock,
  LogOut,
  AlertTriangle,
} from 'lucide-react';
import {
  adminUpsertProduct,
  adminDeleteProduct,
  adminUpsertCategory,
  adminDeleteCategory,
  adminFetchOrders,
  adminUpdateOrderStatus,
  adminResetLocalOverrides,
  readImageFileAsDataUrl,
  ORDER_STATUS_META,
} from '../services/catalogService';
import { supabase } from '../utils/supabase';
import { useToast } from '../context/ToastContext';
import { formatPrice } from '../utils/formatPrice';

const ADMIN_SESSION_KEY = 'texnoshop-admin-demo-unlocked';

function slugify(str) {
  return String(str || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9а-яё\s-]/gi, '')
    .replace(/\s+/g, '-')
    .slice(0, 48);
}

export default function AdminPage({
  products = [],
  categories = [],
  catalogSource = 'local',
  onCatalogUpdated,
  ordersRefreshKey = 0,
}) {
  const { addToast } = useToast();

  const [supaUser, setSupaUser] = useState(null);
  const [demoUnlocked, setDemoUnlocked] = useState(() => {
    try {
      return sessionStorage.getItem(ADMIN_SESSION_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState('');

  const [tab, setTab] = useState('products');
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('all');

  // Заказы
  const [orders, setOrders] = useState([]);
  const [ordersSource, setOrdersSource] = useState('local');
  const [ordersError, setOrdersError] = useState(null);
  const [loadingOrders, setLoadingOrders] = useState(false);

  // Редактор товара
  const [editingProduct, setEditingProduct] = useState(null);
  // Редактор категории
  const [editingCategory, setEditingCategory] = useState(null);

  const unlocked = Boolean(supaUser) || demoUnlocked;

  const loadOrders = async () => {
    setLoadingOrders(true);
    const res = await adminFetchOrders();
    setOrders(res.orders || []);
    setOrdersSource(res.source || 'local');
    setOrdersError(res.error || null);
    setLoadingOrders(false);
  };

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    supabase.auth.getSession().then(({ data }) => {
      setSupaUser(data?.session?.user || null);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setSupaUser(session?.user || null);
    });
    return () => sub?.subscription?.unsubscribe?.();
  }, []);

  useEffect(() => {
    if (unlocked) {
      loadOrders();
    }
  }, [unlocked, supaUser?.id, ordersRefreshKey]);

  const handleSupabaseLogin = async (e) => {
    e.preventDefault();
    setAuthError('');
    setSigningIn(true);
    const { data, error } = await supabase.auth.signInWithPassword({
      email: emailInput.trim(),
      password: passwordInput,
    });
    setSigningIn(false);
    if (error) {
      setAuthError(error.message || 'Неверный email или пароль администратора');
      return;
    }
    setSupaUser(data?.user || null);
    addToast('Вы вошли как администратор Supabase!');
  };

  const handleEnterDemoMode = () => {
    try {
      sessionStorage.setItem(ADMIN_SESSION_KEY, '1');
    } catch {
      // ignore
    }
    setDemoUnlocked(true);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    try {
      sessionStorage.removeItem(ADMIN_SESSION_KEY);
    } catch {
      // ignore
    }
    setSupaUser(null);
    setDemoUnlocked(false);
  };

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      if (catFilter !== 'all' && p.categorySlug !== catFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          p.name.toLowerCase().includes(q) ||
          (p.sku && p.sku.toLowerCase().includes(q)) ||
          (p.brand && p.brand.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [products, catFilter, search]);

  const openNewProductForm = () => {
    const firstCat = categories[0] || { slug: 'apple-iphone', name: 'Apple iPhone' };
    setEditingProduct({
      id: null,
      name: '',
      slug: '',
      sku: `TX-${Date.now().toString().slice(-5)}`,
      categorySlug: firstCat.slug,
      category: firstCat.name,
      brand: 'Apple',
      price: 6990000,
      oldPrice: '',
      stock: 5,
      availabilityStatus: 'in_stock',
      isConfirmed: true,
      isDemoData: true,
      isNew: true,
      isHit: false,
      popular: false,
      description: '',
      images: [],
      newImageUrl: '',
      specs: [{ label: 'Гарантия', value: '12 месяцев TEXNO SHOP' }],
    });
  };

  const openEditProductForm = (product) => {
    setEditingProduct({
      ...product,
      oldPrice: product.oldPrice ?? '',
      images: [...(product.images?.length ? product.images : product.image ? [product.image] : [])],
      newImageUrl: '',
      specs: product.specs?.length ? product.specs.map((s) => ({ ...s })) : [],
    });
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    if (!editingProduct.name.trim()) {
      addToast('Укажите название товара', 'error');
      return;
    }
    const cat = categories.find((c) => c.slug === editingProduct.categorySlug);
    const images =
      editingProduct.images.length > 0
        ? editingProduct.images
        : [cat?.bannerImage || 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9d/Silver_iPhone_17_Pro_Max.jpg/960px-Silver_iPhone_17_Pro_Max.jpg'];

    const payload = {
      ...editingProduct,
      id: editingProduct.id || Date.now(),
      slug: editingProduct.slug || slugify(editingProduct.name) || `item-${Date.now()}`,
      category: cat ? cat.name : editingProduct.category,
      price: Number(editingProduct.price) || 0,
      oldPrice: editingProduct.oldPrice ? Number(editingProduct.oldPrice) : null,
      stock: Math.max(0, Number(editingProduct.stock) || 0),
      image: images[0],
      images,
      specs: editingProduct.specs.filter((s) => s.label.trim() && s.value.trim()),
    };
    delete payload.newImageUrl;

    const res = await adminUpsertProduct(payload);
    await onCatalogUpdated?.();
    setEditingProduct(null);
    addToast(
      res.supabaseSynced
        ? 'Товар сохранён в Supabase и каталоге'
        : 'Товар сохранён в едином каталоге (локальная сессия)',
      'success'
    );
  };

  const handleQuickUpdateField = async (product, field, value) => {
    const updated = {
      ...product,
      [field]: field === 'stock' || field === 'price' ? Math.max(0, Number(value) || 0) : value,
    };
    if (field === 'stock') {
      updated.availabilityStatus =
        updated.isConfirmed === false
          ? 'unconfirmed'
          : updated.stock > 0
          ? 'in_stock'
          : 'preorder';
    }
    await adminUpsertProduct(updated);
    await onCatalogUpdated?.();
    addToast(`Обновлено: ${product.name}`, 'info');
  };

  const handleDeleteProduct = async (product) => {
    await adminDeleteProduct(product.id);
    await onCatalogUpdated?.();
    addToast(`Товар «${product.name}» удалён из каталога`, 'info');
  };

  const handleProductFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await readImageFileAsDataUrl(file);
      setEditingProduct((prev) => ({
        ...prev,
        images: [...prev.images, dataUrl],
      }));
      addToast('Фото добавлено к товару');
    } catch (err) {
      addToast(err.message, 'error');
    }
    e.target.value = '';
  };

  const openNewCategoryForm = () => {
    setEditingCategory({
      id: Date.now(),
      slug: '',
      name: '',
      shortName: '',
      group: 'Электроника',
      icon: 'Cpu',
      tagline: '',
      bannerImage: '',
      sortOrder: categories.length + 1,
    });
  };

  const handleSaveCategory = async (e) => {
    e.preventDefault();
    if (!editingCategory.name.trim()) {
      addToast('Введите название категории', 'error');
      return;
    }
    const payload = {
      ...editingCategory,
      slug: editingCategory.slug.trim() || slugify(editingCategory.name),
      shortName: editingCategory.shortName.trim() || editingCategory.name.trim(),
      sortOrder: Number(editingCategory.sortOrder) || 99,
    };
    const res = await adminUpsertCategory(payload);
    await onCatalogUpdated?.();
    setEditingCategory(null);
    addToast(
      res.supabaseSynced ? 'Категория сохранена в Supabase' : 'Категория обновлена в каталоге'
    );
  };

  const handleDeleteCategory = async (cat) => {
    await adminDeleteCategory(cat.slug);
    await onCatalogUpdated?.();
    addToast(`Категория «${cat.name}» удалена`, 'info');
  };

  const handleOrderStatusChange = async (orderId, status) => {
    await adminUpdateOrderStatus(orderId, status);
    await loadOrders();
    addToast(`Статус заказа обновлён: ${ORDER_STATUS_META[status]?.label || status}`);
  };

  const handleResetDemo = async () => {
    adminResetLocalOverrides();
    await onCatalogUpdated?.();
    await loadOrders();
    addToast('Локальные изменения сброшены к базовому каталогу TEXNO SHOP', 'info');
  };

  if (!unlocked) {
    return (
      <div className="page-enter page-top-offset container">
        <div className="admin-login-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
            <div className="logo-icon">
              <Lock size={18} />
            </div>
            <div>
              <h1 style={{ fontSize: '1.25rem', fontWeight: 800 }}>Админ-панель TEXNO SHOP</h1>
              <p style={{ fontSize: '.82rem', color: 'var(--text-muted)' }}>
                Войдите через Supabase Auth, чтобы видеть заказы из Telegram и управлять базой
              </p>
            </div>
          </div>

          <form onSubmit={handleSupabaseLogin} className="checkout-form">
            <div className="form-group">
              <label htmlFor="admin-email">Email администратора (Supabase Users)</label>
              <input
                id="admin-email"
                type="email"
                placeholder="admin@texnoshop.uz"
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                required
              />
            </div>
            <div className={`form-group ${authError ? 'error' : ''}`}>
              <label htmlFor="admin-pass">Пароль</label>
              <input
                id="admin-pass"
                type="password"
                placeholder="Пароль пользователя Supabase"
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                required
              />
              {authError && <span className="form-error">{authError}</span>}
            </div>
            <button
              type="submit"
              disabled={signingIn}
              className="btn btn-primary btn-lg full-width"
            >
              {signingIn ? 'Вход...' : 'Войти через Supabase Auth'}
            </button>
          </form>

          <div
            style={{
              marginTop: 18,
              paddingTop: 16,
              borderTop: '1px solid var(--border)',
              textAlign: 'center',
            }}
          >
            <p style={{ fontSize: '.78rem', color: 'var(--text-muted)', marginBottom: 10 }}>
              Чтобы видеть заказы со всех устройств, создайте пользователя в Supabase (Authentication → Users).
              Либо откройте локальный демо-режим браузера:
            </p>
            <button
              type="button"
              className="btn btn-outline full-width"
              onClick={handleEnterDemoMode}
            >
              Открыть в локальном демо-режиме
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-enter page-top-offset">
      <div className="container">
        <div className="admin-toolbar" style={{ marginBottom: 22 }}>
          <div>
            <h1 style={{ fontSize: '1.75rem', fontWeight: 800 }}>Админ-панель TEXNO SHOP</h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '.9rem' }}>
              {supaUser
                ? `Облачный режим Supabase Auth (${supaUser.email})`
                : 'Локальный демо-режим (для просмотра заказов из Telegram войдите через Supabase Auth)'}
            </p>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <Link to="/catalog" className="btn btn-outline btn-sm">
              <ExternalLink size={15} />
              Открыть витрину
            </Link>
            <button type="button" className="btn btn-ghost btn-sm" onClick={handleResetDemo}>
              <RotateCcw size={15} />
              Сбросить локальные правки
            </button>
            <button type="button" className="btn btn-outline btn-sm" onClick={handleLogout}>
              <LogOut size={15} />
              Выйти
            </button>
          </div>
        </div>

        <div className="admin-stats-grid">
          <div className="admin-stat-card">
            <span>Товаров в каталоге</span>
            <strong>{products.length}</strong>
          </div>
          <div className="admin-stat-card">
            <span>Категорий техники</span>
            <strong>{categories.length}</strong>
          </div>
          <div className="admin-stat-card">
            <span>Заказов зафиксировано</span>
            <strong>{orders.length}</strong>
          </div>
          <div className="admin-stat-card">
            <span>Источник каталога</span>
            <strong style={{ fontSize: '1.15rem' }}>
              {catalogSource === 'supabase' ? 'Supabase DB' : 'Единый каталог + Local'}
            </strong>
          </div>
        </div>

        <div className="admin-shell">
          <aside className="admin-sidebar">
            <div className="admin-sidebar-title">Управление</div>
            <button
              type="button"
              className={`admin-nav-btn ${tab === 'products' ? 'active' : ''}`}
              onClick={() => setTab('products')}
            >
              <Package size={17} />
              Товары и остатки
            </button>
            <button
              type="button"
              className={`admin-nav-btn ${tab === 'categories' ? 'active' : ''}`}
              onClick={() => setTab('categories')}
            >
              <FolderTree size={17} />
              Категории ({categories.length})
            </button>
            <button
              type="button"
              className={`admin-nav-btn ${tab === 'orders' ? 'active' : ''}`}
              onClick={() => {
                setTab('orders');
                loadOrders();
              }}
            >
              <ShoppingBag size={17} />
              Заказы ({orders.length})
            </button>
            <button
              type="button"
              className={`admin-nav-btn ${tab === 'architecture' ? 'active' : ''}`}
              onClick={() => setTab('architecture')}
            >
              <Database size={17} />
              API и Supabase
            </button>
          </aside>

          <div className="admin-main">
            {/* TAB 1: PRODUCTS */}
            {tab === 'products' && (
              <div className="admin-card">
                <div className="admin-toolbar">
                  <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', flex: 1 }}>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                        border: '1px solid var(--border)',
                        borderRadius: 'var(--radius-sm)',
                        padding: '0 12px',
                        minWidth: 220,
                      }}
                    >
                      <Search size={16} color="var(--text-muted)" />
                      <input
                        type="text"
                        placeholder="Поиск по названию, SKU..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        style={{ border: 'none', outline: 'none', padding: '8px 0', width: '100%' }}
                      />
                    </div>
                    <select
                      className="filter-select"
                      value={catFilter}
                      onChange={(e) => setCatFilter(e.target.value)}
                    >
                      <option value="all">Все категории</option>
                      {categories.map((c) => (
                        <option key={c.slug} value={c.slug}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <button type="button" className="btn btn-primary" onClick={openNewProductForm}>
                    <Plus size={17} />
                    Добавить товар
                  </button>
                </div>

                <div className="admin-table-wrap">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Товар / Артикул</th>
                        <th>Категория</th>
                        <th>Цена (сум)</th>
                        <th>Остаток</th>
                        <th>Статус</th>
                        <th>Действия</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredProducts.map((p) => (
                        <tr key={p.id}>
                          <td>
                            <div className="admin-prod-cell">
                              <img src={p.images?.[0] || p.image} alt={p.name} />
                              <div>
                                <div style={{ fontWeight: 700, color: 'var(--black)' }}>{p.name}</div>
                                <div style={{ fontSize: '.74rem', color: 'var(--text-muted)' }}>
                                  {p.sku} · {p.brand}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td>{p.category}</td>
                          <td>
                            <input
                              type="number"
                              className="admin-inline-input"
                              defaultValue={p.price}
                              onBlur={(e) => {
                                const v = Number(e.target.value);
                                if (v !== p.price) handleQuickUpdateField(p, 'price', v);
                              }}
                              aria-label={`Цена ${p.name}`}
                            />
                          </td>
                          <td>
                            <input
                              type="number"
                              min="0"
                              className="admin-inline-input"
                              style={{ width: 70 }}
                              defaultValue={p.stock}
                              onBlur={(e) => {
                                const v = Number(e.target.value);
                                if (v !== p.stock) handleQuickUpdateField(p, 'stock', v);
                              }}
                              aria-label={`Остаток ${p.name}`}
                            />
                          </td>
                          <td>
                            <span
                              className={`status-pill ${
                                p.isConfirmed === false
                                  ? 'unconfirmed'
                                  : p.stock > 0
                                  ? 'in_stock'
                                  : 'preorder'
                              }`}
                            >
                              {p.isConfirmed === false
                                ? 'Предварительно'
                                : p.stock > 0
                                ? 'В наличии'
                                : 'Под заказ'}
                            </span>
                          </td>
                          <td>
                            <div style={{ display: 'flex', gap: 6 }}>
                              <button
                                type="button"
                                className="btn btn-outline btn-sm"
                                onClick={() => openEditProductForm(p)}
                                title="Редактировать"
                              >
                                <Pencil size={14} />
                              </button>
                              <button
                                type="button"
                                className="btn btn-ghost btn-sm"
                                onClick={() => handleDeleteProduct(p)}
                                title="Удалить"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* TAB 2: CATEGORIES */}
            {tab === 'categories' && (
              <div className="admin-card">
                <div className="admin-toolbar">
                  <h2 style={{ fontSize: '1.15rem', fontWeight: 700 }}>
                    Управление категориями техники
                  </h2>
                  <button type="button" className="btn btn-primary" onClick={openNewCategoryForm}>
                    <Plus size={17} />
                    Добавить категорию
                  </button>
                </div>

                <div className="admin-table-wrap">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Категория</th>
                        <th>Slug</th>
                        <th>Группа</th>
                        <th>Товаров</th>
                        <th>Порядок</th>
                        <th>Действия</th>
                      </tr>
                    </thead>
                    <tbody>
                      {categories.map((cat) => {
                        const count = products.filter((p) => p.categorySlug === cat.slug).length;
                        return (
                          <tr key={cat.slug}>
                            <td>
                              <div className="admin-prod-cell">
                                {cat.bannerImage && <img src={cat.bannerImage} alt={cat.name} />}
                                <div>
                                  <strong>{cat.name}</strong>
                                  <div style={{ fontSize: '.74rem', color: 'var(--text-muted)' }}>
                                    {cat.tagline?.slice(0, 52)}...
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td>
                              <code>{cat.slug}</code>
                            </td>
                            <td>{cat.group}</td>
                            <td>{count}</td>
                            <td>{cat.sortOrder}</td>
                            <td>
                              <div style={{ display: 'flex', gap: 6 }}>
                                <button
                                  type="button"
                                  className="btn btn-outline btn-sm"
                                  onClick={() => setEditingCategory({ ...cat })}
                                >
                                  <Pencil size={14} />
                                </button>
                                <button
                                  type="button"
                                  className="btn btn-ghost btn-sm"
                                  onClick={() => handleDeleteCategory(cat)}
                                >
                                  <Trash2 size={14} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* TAB 3: ORDERS */}
            {tab === 'orders' && (
              <div className="admin-card">
                <div className="admin-toolbar">
                  <div>
                    <h2 style={{ fontSize: '1.15rem', fontWeight: 700 }}>Заказы покупателей</h2>
                    <span style={{ fontSize: '.8rem', color: 'var(--text-muted)' }}>
                      Источник: {ordersSource === 'supabase' ? 'Supabase DB + локальные' : 'Только локальная сессия браузера'}
                    </span>
                  </div>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={loadOrders}
                    disabled={loadingOrders}
                  >
                    Обновить список
                  </button>
                </div>

                {!supaUser && (
                  <div className="unconfirmed-notice">
                    <AlertTriangle size={17} />
                    <div>
                      <strong>Вы сейчас в локальном демо-режиме:</strong> заказы, оформленные
                      покупателями из Telegram Mini App или с других устройств, хранятся в Supabase
                      под защитой RLS. Нажмите <strong>«Выйти»</strong> сверху и войдите через{' '}
                      <strong>Supabase Auth</strong> (email + пароль из Supabase → Authentication → Users),
                      чтобы загрузить все заказы из облачной базы.
                      {ordersError && (
                        <div style={{ marginTop: 4, fontSize: '.78rem' }}>
                          Ответ базы: {ordersError}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {orders.length === 0 ? (
                  <div className="empty-state" style={{ padding: 32 }}>
                    <ShoppingBag size={44} />
                    <h3>Заказов пока нет</h3>
                    <p>Оформите тестовый заказ через корзину или кнопку «Купить сейчас» — он сразу появится здесь.</p>
                  </div>
                ) : (
                  <div className="admin-table-wrap">
                    <table className="admin-table">
                      <thead>
                        <tr>
                          <th>Дата / ID</th>
                          <th>Клиент</th>
                          <th>Состав заказа</th>
                          <th>Сумма</th>
                          <th>Статус</th>
                        </tr>
                      </thead>
                      <tbody>
                        {orders.map((order) => {
                          const meta = ORDER_STATUS_META[order.status] || ORDER_STATUS_META.new;
                          return (
                            <tr key={order.id}>
                              <td>
                                <div style={{ fontWeight: 600 }}>
                                  {order.created_at
                                    ? new Date(order.created_at).toLocaleString('ru-RU')
                                    : 'Только что'}
                                </div>
                                <code style={{ fontSize: '.72rem', color: 'var(--text-muted)' }}>
                                  {String(order.id).slice(0, 8)}
                                </code>
                              </td>
                              <td>
                                <strong>{order.customer_name}</strong>
                                <div style={{ fontSize: '.78rem', color: 'var(--text-secondary)' }}>
                                  {order.customer_phone} · {order.customer_email}
                                </div>
                                <div style={{ fontSize: '.75rem', color: 'var(--text-muted)' }}>
                                  {order.shipping_address}
                                </div>
                              </td>
                              <td>
                                {(order.items || []).map((item, idx) => (
                                  <div key={idx} style={{ fontSize: '.8rem' }}>
                                    • {item.product_name} × {item.quantity} ({formatPrice(item.price)})
                                  </div>
                                ))}
                              </td>
                              <td>
                                <strong>{formatPrice(order.total_price)}</strong>
                              </td>
                              <td>
                                <select
                                  className="filter-select"
                                  value={order.status}
                                  onChange={(e) => handleOrderStatusChange(order.id, e.target.value)}
                                >
                                  {Object.entries(ORDER_STATUS_META).map(([key, info]) => (
                                    <option key={key} value={key}>
                                      {info.label}
                                    </option>
                                  ))}
                                </select>
                                <div style={{ marginTop: 4 }}>
                                  <span className={`status-pill ${meta.color === 'success' ? 'in_stock' : meta.color === 'warning' ? 'unconfirmed' : 'preorder'}`}>
                                    {meta.label}
                                  </span>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* TAB 4: ARCHITECTURE & SUPABASE */}
            {tab === 'architecture' && (
              <div className="admin-card">
                <h2 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: 12 }}>
                  Архитектура базы данных и API TEXNO SHOP
                </h2>
                <p style={{ color: 'var(--text-secondary)', fontSize: '.92rem', marginBottom: 16 }}>
                  Вся витрина, карточки товаров, конфигураторы и админ-панель работают через единый
                  сервисный слой <code>src/services/catalogService.js</code>.
                </p>
                <div className="specs-list">
                  <div className="spec-row">
                    <span>Таблица категорий</span>
                    <strong>public.categories (slug, sort_order, banner_image, group_name)</strong>
                  </div>
                  <div className="spec-row">
                    <span>Таблица товаров</span>
                    <strong>public.products (sku, category_slug, stock, variants, specs, is_confirmed)</strong>
                  </div>
                  <div className="spec-row">
                    <span>Заказы и позиции</span>
                    <strong>public.orders + public.order_items (status: new / processing / shipped / completed / cancelled)</strong>
                  </div>
                  <div className="spec-row">
                    <span>Пользователи Telegram</span>
                    <strong>public.customers (telegram_user_id, username, phone)</strong>
                  </div>
                  <div className="spec-row">
                    <span>SQL-миграция</span>
                    <strong>supabase/schema.sql (готова к запуску в Supabase SQL Editor)</strong>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* MODAL: ADD / EDIT PRODUCT */}
      {editingProduct && (
        <div className="modal-overlay" onClick={() => setEditingProduct(null)}>
          <div className="modal modal-wide" style={{ padding: 26 }} onClick={(e) => e.stopPropagation()}>
            <button type="button" className="modal-close" onClick={() => setEditingProduct(null)}>
              <X size={20} />
            </button>
            <h2 style={{ fontSize: '1.3rem', fontWeight: 800, marginBottom: 16 }}>
              {editingProduct.id ? 'Редактирование товара' : 'Новый товар в каталог'}
            </h2>

            <form onSubmit={handleSaveProduct} className="checkout-form">
              <div className="admin-form-grid">
                <div className="form-group">
                  <label>Название модели *</label>
                  <input
                    type="text"
                    value={editingProduct.name}
                    onChange={(e) => setEditingProduct((p) => ({ ...p, name: e.target.value }))}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Артикул (SKU)</label>
                  <input
                    type="text"
                    value={editingProduct.sku}
                    onChange={(e) => setEditingProduct((p) => ({ ...p, sku: e.target.value }))}
                  />
                </div>
                <div className="form-group">
                  <label>Категория *</label>
                  <select
                    value={editingProduct.categorySlug}
                    onChange={(e) => {
                      const cat = categories.find((c) => c.slug === e.target.value);
                      setEditingProduct((p) => ({
                        ...p,
                        categorySlug: e.target.value,
                        category: cat?.name || p.category,
                      }));
                    }}
                  >
                    {categories.map((c) => (
                      <option key={c.slug} value={c.slug}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Бренд</label>
                  <input
                    type="text"
                    value={editingProduct.brand}
                    onChange={(e) => setEditingProduct((p) => ({ ...p, brand: e.target.value }))}
                  />
                </div>
                <div className="form-group">
                  <label>Цена (сум) *</label>
                  <input
                    type="number"
                    min="0"
                    value={editingProduct.price}
                    onChange={(e) => setEditingProduct((p) => ({ ...p, price: e.target.value }))}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Старая цена (сум, если есть скидка)</label>
                  <input
                    type="number"
                    min="0"
                    value={editingProduct.oldPrice}
                    onChange={(e) => setEditingProduct((p) => ({ ...p, oldPrice: e.target.value }))}
                  />
                </div>
                <div className="form-group">
                  <label>Остаток на складе (шт.)</label>
                  <input
                    type="number"
                    min="0"
                    value={editingProduct.stock}
                    onChange={(e) => setEditingProduct((p) => ({ ...p, stock: e.target.value }))}
                  />
                </div>
                <div className="form-group">
                  <label>Статус наличия</label>
                  <select
                    value={editingProduct.availabilityStatus}
                    onChange={(e) =>
                      setEditingProduct((p) => ({
                        ...p,
                        availabilityStatus: e.target.value,
                        isConfirmed: e.target.value !== 'unconfirmed',
                      }))
                    }
                  >
                    <option value="in_stock">В наличии</option>
                    <option value="preorder">Под заказ</option>
                    <option value="unconfirmed">Не подтверждено (ожидается)</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label>Описание</label>
                <textarea
                  rows={3}
                  value={editingProduct.description}
                  onChange={(e) => setEditingProduct((p) => ({ ...p, description: e.target.value }))}
                />
              </div>

              <div className="form-group">
                <label>Фотографии товара (URL или загрузка файла)</label>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <input
                    type="url"
                    placeholder="https://..."
                    style={{ flex: 1, minWidth: 200 }}
                    value={editingProduct.newImageUrl}
                    onChange={(e) =>
                      setEditingProduct((p) => ({ ...p, newImageUrl: e.target.value }))
                    }
                  />
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={() => {
                      if (!editingProduct.newImageUrl.trim()) return;
                      setEditingProduct((p) => ({
                        ...p,
                        images: [...p.images, p.newImageUrl.trim()],
                        newImageUrl: '',
                      }));
                    }}
                  >
                    Добавить URL
                  </button>
                  <label className="btn btn-outline" style={{ cursor: 'pointer' }}>
                    <Upload size={16} />
                    Загрузить фото
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleProductFileUpload}
                      style={{ display: 'none' }}
                    />
                  </label>
                </div>

                {editingProduct.images.length > 0 && (
                  <div className="admin-img-preview-row">
                    {editingProduct.images.map((url, idx) => (
                      <div className="admin-img-chip" key={idx}>
                        <img src={url} alt="" />
                        <button
                          type="button"
                          onClick={() =>
                            setEditingProduct((p) => ({
                              ...p,
                              images: p.images.filter((_, i) => i !== idx),
                            }))
                          }
                          aria-label="Удалить фото"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '.86rem' }}>
                  <input
                    type="checkbox"
                    checked={Boolean(editingProduct.isNew)}
                    onChange={(e) => setEditingProduct((p) => ({ ...p, isNew: e.target.checked }))}
                  />
                  Новинка
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '.86rem' }}>
                  <input
                    type="checkbox"
                    checked={Boolean(editingProduct.isHit)}
                    onChange={(e) => setEditingProduct((p) => ({ ...p, isHit: e.target.checked }))}
                  />
                  Хит продаж
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '.86rem' }}>
                  <input
                    type="checkbox"
                    checked={Boolean(editingProduct.popular)}
                    onChange={(e) => setEditingProduct((p) => ({ ...p, popular: e.target.checked }))}
                  />
                  Популярный товар
                </label>
              </div>

              <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 8 }}>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setEditingProduct(null)}
                >
                  Отмена
                </button>
                <button type="submit" className="btn btn-primary">
                  <Check size={17} />
                  Сохранить товар
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: ADD / EDIT CATEGORY */}
      {editingCategory && (
        <div className="modal-overlay" onClick={() => setEditingCategory(null)}>
          <div className="modal checkout-modal" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="modal-close" onClick={() => setEditingCategory(null)}>
              <X size={20} />
            </button>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: 16 }}>
              Редактор категории
            </h2>

            <form onSubmit={handleSaveCategory} className="checkout-form">
              <div className="form-group">
                <label>Название категории *</label>
                <input
                  type="text"
                  value={editingCategory.name}
                  onChange={(e) =>
                    setEditingCategory((c) => ({ ...c, name: e.target.value }))
                  }
                  required
                />
              </div>
              <div className="form-group">
                <label>URL-идентификатор (slug)</label>
                <input
                  type="text"
                  placeholder="например, smart-glasses"
                  value={editingCategory.slug}
                  onChange={(e) =>
                    setEditingCategory((c) => ({ ...c, slug: e.target.value }))
                  }
                />
              </div>
              <div className="admin-form-grid">
                <div className="form-group">
                  <label>Группа</label>
                  <input
                    type="text"
                    value={editingCategory.group}
                    onChange={(e) =>
                      setEditingCategory((c) => ({ ...c, group: e.target.value }))
                    }
                  />
                </div>
                <div className="form-group">
                  <label>Порядок сортировки</label>
                  <input
                    type="number"
                    value={editingCategory.sortOrder}
                    onChange={(e) =>
                      setEditingCategory((c) => ({ ...c, sortOrder: e.target.value }))
                    }
                  />
                </div>
              </div>
              <div className="form-group">
                <label>Описание раздела</label>
                <textarea
                  rows={2}
                  value={editingCategory.tagline}
                  onChange={(e) =>
                    setEditingCategory((c) => ({ ...c, tagline: e.target.value }))
                  }
                />
              </div>
              <div className="form-group">
                <label>Фото баннера категории (URL)</label>
                <input
                  type="url"
                  value={editingCategory.bannerImage}
                  onChange={(e) =>
                    setEditingCategory((c) => ({ ...c, bannerImage: e.target.value }))
                  }
                />
              </div>
              <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setEditingCategory(null)}
                >
                  Отмена
                </button>
                <button type="submit" className="btn btn-primary">
                  Сохранить категорию
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
