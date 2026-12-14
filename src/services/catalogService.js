import { categories as defaultCategories, getCategoryBySlug } from '../data/categories';
import defaultProducts from '../data/products';
import { supabase } from '../utils/supabase';

// Предотвращаем загрузку устаревших строк StyleShop (одежда/обувь/дом) из старой таблицы Supabase,
// пока пользователь не обновит БД новым скриптом supabase/schema.sql.
const LEGACY_CATEGORIES = new Set(['Одежда', 'Обувь', 'Дом и быт', 'Аксессуары']);

const STORAGE_KEYS = {
  PRODUCTS: 'texnoshop-admin-products-v1',
  CATEGORIES: 'texnoshop-admin-categories-v1',
  ORDERS: 'texnoshop-admin-orders-v1',
  DELETED_PRODUCT_IDS: 'texnoshop-admin-deleted-products-v1',
  DELETED_CATEGORY_SLUGS: 'texnoshop-admin-deleted-categories-v1',
};

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.warn('localStorage write failed:', err);
  }
}

export const ORDER_STATUS_META = {
  new: { label: 'Новый', color: 'info' },
  processing: { label: 'В обработке', color: 'warning' },
  shipped: { label: 'Отправлен', color: 'primary' },
  completed: { label: 'Выполнен', color: 'success' },
  cancelled: { label: 'Отменён', color: 'danger' },
};

export function normalizeCategoryRow(row) {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    shortName: row.short_name || row.shortName || row.name,
    group: row.group_name || row.group || 'Электроника',
    icon: row.icon || 'Cpu',
    tagline: row.tagline || '',
    bannerImage: row.banner_image || row.bannerImage || '',
    sortOrder: row.sort_order ?? row.sortOrder ?? 99,
  };
}

export function categoryToDbRow(cat) {
  return {
    slug: cat.slug,
    name: cat.name,
    short_name: cat.shortName || cat.name,
    group_name: cat.group || 'Электроника',
    icon: cat.icon || 'Cpu',
    tagline: cat.tagline || '',
    banner_image: cat.bannerImage || '',
    sort_order: Number(cat.sortOrder ?? 99),
  };
}

export function normalizeProductRow(item) {
  const images =
    Array.isArray(item.images) && item.images.length > 0
      ? item.images
      : item.image
      ? [item.image]
      : [];

  return {
    id: item.id,
    slug: item.slug || `product-${item.id}`,
    sku: item.sku || `TX-${String(item.id).padStart(4, '0')}`,
    name: item.name,
    category: item.category,
    categorySlug: item.category_slug || item.categorySlug || '',
    brand: item.brand || 'Apple',
    price: Number(item.price) || 0,
    oldPrice:
      item.old_price !== undefined
        ? item.old_price !== null
          ? Number(item.old_price)
          : null
        : item.oldPrice ?? null,
    stock: item.stock !== undefined ? Number(item.stock) : 5,
    availabilityStatus: item.availability_status || item.availabilityStatus || 'in_stock',
    isConfirmed: item.is_confirmed !== undefined ? Boolean(item.is_confirmed) : item.isConfirmed !== false,
    isDemoData: item.is_demo_data !== undefined ? Boolean(item.is_demo_data) : item.isDemoData !== false,
    badgeLabel: item.badge_label || item.badgeLabel || '',
    rating: Number(item.rating ?? 4.9),
    reviews: Number(item.reviews ?? 0),
    popular: Boolean(item.popular),
    isNew: item.is_new !== undefined ? Boolean(item.is_new) : Boolean(item.isNew),
    isHit: item.is_hit !== undefined ? Boolean(item.is_hit) : Boolean(item.isHit),
    topOfWeek: item.top_of_week !== undefined ? Boolean(item.top_of_week) : Boolean(item.topOfWeek),
    isConfigurable:
      item.is_configurable !== undefined ? Boolean(item.is_configurable) : Boolean(item.isConfigurable),
    image: item.image || images[0] || '',
    images,
    description: item.description || '',
    variants: item.variants || null,
    specs: Array.isArray(item.specs) ? item.specs : [],
    isActive: item.is_active !== undefined ? Boolean(item.is_active) : true,
  };
}

export function productToDbRow(product) {
  const images =
    Array.isArray(product.images) && product.images.length > 0
      ? product.images
      : product.image
      ? [product.image]
      : [];

  return {
    id: product.id ? Number(product.id) : undefined,
    slug: product.slug || `product-${Date.now()}`,
    sku: product.sku || `TX-${Date.now().toString().slice(-5)}`,
    name: product.name,
    category: product.category,
    category_slug: product.categorySlug,
    brand: product.brand || 'Apple',
    price: Number(product.price) || 0,
    old_price: product.oldPrice ? Number(product.oldPrice) : null,
    stock: Math.max(0, Number(product.stock ?? 0)),
    availability_status: product.availabilityStatus || 'in_stock',
    is_confirmed: product.isConfirmed !== false,
    is_demo_data: product.isDemoData !== false,
    badge_label: product.badgeLabel || null,
    rating: Number(product.rating ?? 5.0),
    reviews: Number(product.reviews ?? 0),
    popular: Boolean(product.popular),
    is_new: Boolean(product.isNew),
    is_hit: Boolean(product.isHit),
    top_of_week: Boolean(product.topOfWeek),
    is_configurable: Boolean(product.isConfigurable),
    image: product.image || images[0] || '',
    images,
    description: product.description || '',
    variants: product.variants || null,
    specs: Array.isArray(product.specs) ? product.specs : [],
    is_active: product.isActive !== false,
  };
}

function mergeWithLocalOverrides(baseCategories, baseProducts) {
  const customCats = readStorage(STORAGE_KEYS.CATEGORIES, []);
  const deletedCatSlugs = new Set(readStorage(STORAGE_KEYS.DELETED_CATEGORY_SLUGS, []));

  const catMap = new Map();
  for (const cat of baseCategories) {
    if (!deletedCatSlugs.has(cat.slug)) {
      catMap.set(cat.slug, cat);
    }
  }
  for (const cat of customCats) {
    if (!deletedCatSlugs.has(cat.slug)) {
      catMap.set(cat.slug, normalizeCategoryRow(cat));
    }
  }
  const mergedCategories = Array.from(catMap.values()).sort((a, b) => a.sortOrder - b.sortOrder);

  const customProducts = readStorage(STORAGE_KEYS.PRODUCTS, []);
  const deletedIds = new Set(readStorage(STORAGE_KEYS.DELETED_PRODUCT_IDS, []).map(String));

  const prodMap = new Map();
  for (const p of baseProducts) {
    if (!deletedIds.has(String(p.id))) {
      prodMap.set(String(p.id), p);
    }
  }
  for (const p of customProducts) {
    if (!deletedIds.has(String(p.id))) {
      prodMap.set(String(p.id), normalizeProductRow(p));
    }
  }
  const mergedProducts = Array.from(prodMap.values()).filter((p) => p.isActive !== false);

  return { mergedCategories, mergedProducts };
}

export async function fetchCatalog() {
  let resolvedCategories = [...defaultCategories].sort((a, b) => a.sortOrder - b.sortOrder);
  let resolvedProducts = defaultProducts.map((p) => normalizeProductRow(p));
  let source = 'local';

  try {
    const [catRes, prodRes] = await Promise.all([
      supabase.from('categories').select('*').order('sort_order', { ascending: true }),
      supabase.from('products').select('*').order('id', { ascending: true }),
    ]);

    if (!catRes.error && Array.isArray(catRes.data) && catRes.data.length >= 10) {
      const hasIphoneCat = catRes.data.some((c) => c.slug === 'apple-iphone');
      if (hasIphoneCat) {
        resolvedCategories = catRes.data.map(normalizeCategoryRow);
      }
    }

    if (!prodRes.error && Array.isArray(prodRes.data) && prodRes.data.length > 0) {
      const hasLegacyRows = prodRes.data.some((r) => LEGACY_CATEGORIES.has(r.category));
      const hasElectronicsSlug = prodRes.data.some((r) => Boolean(r.category_slug));
      if (!hasLegacyRows && hasElectronicsSlug) {
        resolvedProducts = prodRes.data.map(normalizeProductRow);
        source = 'supabase';
      }
    }
  } catch (err) {
    console.warn('TEXNO SHOP catalog fallback to unified local store:', err?.message || err);
  }

  const { mergedCategories, mergedProducts } = mergeWithLocalOverrides(
    resolvedCategories,
    resolvedProducts
  );

  return {
    categories: mergedCategories,
    products: mergedProducts,
    source,
  };
}

export function getCategoryProducts(products, slug, categories = defaultCategories) {
  if (!slug || slug === 'all') return products;
  const cat = getCategoryBySlug(slug, categories);

  return products.filter((p) => {
    if (p.categorySlug === slug) return true;
    if (cat && p.category === cat.name) return true;
    // В общей категории «Игровые приставки» дополнительно показываем основные консоли PlayStation и Xbox
    if (slug === 'gaming-consoles' && [59, 62, 63].includes(Number(p.id))) {
      return true;
    }
    return false;
  });
}

export function getProductByIdOrSlug(products, idOrSlug) {
  const target = String(idOrSlug);
  return products.find((p) => String(p.id) === target || p.slug === target) || null;
}

// ============================================================================
// ЗАКАЗЫ (Checkout + синхронизация для Админ-панели)
// ============================================================================

export async function createOrder({
  id,
  customerName,
  customerEmail,
  customerPhone,
  shippingAddress,
  comment,
  totalPrice,
  items,
  telegramUserId = null,
  telegramUsername = null,
}) {
  const orderId = id || crypto.randomUUID();
  const orderRecord = {
    id: orderId,
    customer_name: customerName,
    customer_email: customerEmail,
    customer_phone: customerPhone,
    shipping_address: shippingAddress,
    comment: comment || '',
    total_price: Number(totalPrice) || 0,
    status: 'new',
    telegram_user_id: telegramUserId,
    telegram_username: telegramUsername,
    created_at: new Date().toISOString(),
    items: (items || []).map((item) => ({
      product_id: typeof item.id === 'number' ? item.id : null,
      product_name: item.variantLabel ? `${item.name} (${item.variantLabel})` : item.name,
      price: Number(item.price) || 0,
      quantity: Number(item.quantity) || 1,
    })),
  };

  // Всегда сохраняем локальную копию, чтобы заказы были видны в админ-панели даже без RLS Select
  const localOrders = readStorage(STORAGE_KEYS.ORDERS, []);
  writeStorage(STORAGE_KEYS.ORDERS, [orderRecord, ...localOrders]);

  let supabaseSynced = false;
  try {
    const { error } = await supabase.from('orders').insert([
      {
        id: orderId,
        customer_name: customerName,
        customer_email: customerEmail,
        customer_phone: customerPhone,
        shipping_address: shippingAddress,
        comment: comment || '',
        total_price: Number(totalPrice) || 0,
        status: 'new',
        telegram_user_id: telegramUserId,
        telegram_username: telegramUsername,
      },
    ]);

    if (!error) {
      const dbItems = orderRecord.items.map((item) => ({
        order_id: orderId,
        ...item,
      }));
      const itemsRes = await supabase.from('order_items').insert(dbItems);
      supabaseSynced = !itemsRes.error;
    }
  } catch (err) {
    console.warn('Supabase order insert fallback:', err?.message || err);
  }

  return { order: orderRecord, supabaseSynced };
}

// ============================================================================
// ADMIN PANEL CRUD API (единый источник данных + Supabase + localStorage)
// ============================================================================

export async function adminUpsertCategory(categoryPayload) {
  const normalized = normalizeCategoryRow(categoryPayload);

  // Обновляем локальный список категорий
  const current = readStorage(STORAGE_KEYS.CATEGORIES, []);
  const filtered = current.filter((c) => c.slug !== normalized.slug);
  filtered.push(normalized);
  writeStorage(STORAGE_KEYS.CATEGORIES, filtered);

  const deleted = readStorage(STORAGE_KEYS.DELETED_CATEGORY_SLUGS, []).filter(
    (s) => s !== normalized.slug
  );
  writeStorage(STORAGE_KEYS.DELETED_CATEGORY_SLUGS, deleted);

  let supabaseSynced = false;
  let errorMsg = null;
  try {
    const { error } = await supabase
      .from('categories')
      .upsert(categoryToDbRow(normalized), { onConflict: 'slug' });
    if (!error) supabaseSynced = true;
    else errorMsg = error.message;
  } catch (err) {
    errorMsg = err?.message || 'Supabase unavailable';
  }

  return { data: normalized, supabaseSynced, error: errorMsg };
}

export async function adminDeleteCategory(slug) {
  const current = readStorage(STORAGE_KEYS.CATEGORIES, []).filter((c) => c.slug !== slug);
  writeStorage(STORAGE_KEYS.CATEGORIES, current);

  const deleted = Array.from(new Set([...readStorage(STORAGE_KEYS.DELETED_CATEGORY_SLUGS, []), slug]));
  writeStorage(STORAGE_KEYS.DELETED_CATEGORY_SLUGS, deleted);

  let supabaseSynced = false;
  try {
    const { error } = await supabase.from('categories').delete().eq('slug', slug);
    supabaseSynced = !error;
  } catch {
    // fallback local
  }
  return { ok: true, supabaseSynced };
}

export async function adminUpsertProduct(productPayload) {
  const normalized = normalizeProductRow({
    ...productPayload,
    id: productPayload.id || Date.now(),
  });

  const current = readStorage(STORAGE_KEYS.PRODUCTS, []);
  const filtered = current.filter((p) => String(p.id) !== String(normalized.id));
  filtered.push(normalized);
  writeStorage(STORAGE_KEYS.PRODUCTS, filtered);

  const deletedIds = readStorage(STORAGE_KEYS.DELETED_PRODUCT_IDS, []).filter(
    (id) => String(id) !== String(normalized.id)
  );
  writeStorage(STORAGE_KEYS.DELETED_PRODUCT_IDS, deletedIds);

  let supabaseSynced = false;
  let errorMsg = null;
  try {
    const dbRow = productToDbRow(normalized);
    const { error } = await supabase.from('products').upsert(dbRow, { onConflict: 'id' });
    if (!error) supabaseSynced = true;
    else errorMsg = error.message;
  } catch (err) {
    errorMsg = err?.message || 'Supabase unavailable';
  }

  return { data: normalized, supabaseSynced, error: errorMsg };
}

export async function adminDeleteProduct(productId) {
  const current = readStorage(STORAGE_KEYS.PRODUCTS, []).filter(
    (p) => String(p.id) !== String(productId)
  );
  writeStorage(STORAGE_KEYS.PRODUCTS, current);

  const deletedIds = Array.from(
    new Set([...readStorage(STORAGE_KEYS.DELETED_PRODUCT_IDS, []), String(productId)])
  );
  writeStorage(STORAGE_KEYS.DELETED_PRODUCT_IDS, deletedIds);

  let supabaseSynced = false;
  try {
    const { error } = await supabase.from('products').delete().eq('id', productId);
    supabaseSynced = !error;
  } catch {
    // local delete preserved
  }

  return { ok: true, supabaseSynced };
}

export async function adminUpdateProductStock(product, stock, availabilityStatus) {
  const updated = {
    ...product,
    stock: Math.max(0, Number(stock) || 0),
    availabilityStatus:
      availabilityStatus || (Number(stock) > 0 ? 'in_stock' : 'preorder'),
  };
  return adminUpsertProduct(updated);
}

export async function adminFetchOrders() {
  const localOrders = readStorage(STORAGE_KEYS.ORDERS, []);
  let remoteOrders = [];
  let source = 'local';
  let errorMsg = null;

  try {
    const { data, error } = await supabase
      .from('orders')
      .select('*, order_items(*)')
      .order('created_at', { ascending: false });

    if (!error && Array.isArray(data)) {
      remoteOrders = data.map((o) => ({
        ...o,
        items: o.order_items || [],
      }));
      source = 'supabase';
    } else if (error) {
      errorMsg = error.message;
    }
  } catch (err) {
    errorMsg = err?.message || 'Supabase unavailable';
  }

  // Объединяем заказы из Supabase и локальной истории (уникально по id)
  const map = new Map();
  for (const o of localOrders) map.set(o.id, o);
  for (const o of remoteOrders) map.set(o.id, o);

  const merged = Array.from(map.values()).sort(
    (a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0)
  );

  return { orders: merged, source, error: errorMsg };
}

export async function adminUpdateOrderStatus(orderId, status) {
  const localOrders = readStorage(STORAGE_KEYS.ORDERS, []).map((o) =>
    o.id === orderId ? { ...o, status } : o
  );
  writeStorage(STORAGE_KEYS.ORDERS, localOrders);

  let supabaseSynced = false;
  let errorMsg = null;
  try {
    const { error } = await supabase.from('orders').update({ status }).eq('id', orderId);
    if (!error) supabaseSynced = true;
    else errorMsg = error.message;
  } catch (err) {
    errorMsg = err?.message || 'Supabase unavailable';
  }

  return { ok: true, supabaseSynced, error: errorMsg };
}

export function adminResetLocalOverrides() {
  Object.values(STORAGE_KEYS).forEach((key) => {
    try {
      localStorage.removeItem(key);
    } catch {
      // ignore
    }
  });
}

// Загрузка фото товара с устройства: в Supabase Storage (если настроен) или сжатый Data URL
export function readImageFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith('image/')) {
      reject(new Error('Выберите файл изображения (JPG, PNG, WebP)'));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Не удалось прочитать файл'));
    reader.readAsDataURL(file);
  });
}
