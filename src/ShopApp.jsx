import { useState, useEffect, useCallback } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { CartProvider } from './context/CartContext';
import { FavoritesProvider } from './context/FavoritesContext';
import { ToastProvider } from './context/ToastContext';
import Header from './components/Header';
import Footer from './components/Footer';
import CartDrawer from './components/CartDrawer';
import FavoritesDrawer from './components/FavoritesDrawer';
import ProductModal from './components/ProductModal';
import CheckoutModal from './components/CheckoutModal';
import HomePage from './pages/HomePage';
import CatalogPage from './pages/CatalogPage';
import CategoryPage from './pages/CategoryPage';
import ProductPage from './pages/ProductPage';
import IphoneReviewPage from './pages/IphoneReviewPage';
import AboutPage from './pages/AboutPage';
import ContactsPage from './pages/ContactsPage';
import AdminPage from './pages/AdminPage';
import defaultProducts from './data/products';
import { categories as defaultCategories } from './data/categories';
import { fetchCatalog } from './services/catalogService';
import { initTelegramMiniApp } from './utils/telegram';
import './App.css';

function AppContent() {
  const [cartOpen, setCartOpen] = useState(false);
  const [favoritesOpen, setFavoritesOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState(defaultProducts);
  const [categories, setCategories] = useState(defaultCategories);
  const [catalogSource, setCatalogSource] = useState('local');
  const [ordersRefreshKey, setOrdersRefreshKey] = useState(0);

  const loadCatalog = useCallback(async () => {
    try {
      const res = await fetchCatalog();
      setCategories(res.categories);
      setProducts(res.products);
      setCatalogSource(res.source);
    } catch (err) {
      console.warn('Fallback to local TEXNO SHOP catalog:', err);
      setCategories(defaultCategories);
      setProducts(defaultProducts);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    initTelegramMiniApp();
    loadCatalog();
  }, [loadCatalog]);

  useEffect(() => {
    if (cartOpen || favoritesOpen || selectedProduct || checkoutOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [cartOpen, favoritesOpen, selectedProduct, checkoutOpen]);

  const handleCheckout = () => {
    setCartOpen(false);
    setCheckoutOpen(true);
  };

  const handleBuyNow = () => {
    setSelectedProduct(null);
    setFavoritesOpen(false);
    setCartOpen(false);
    setCheckoutOpen(true);
  };

  return (
    <BrowserRouter>
      <div className="app">
        <Header
          onCartOpen={() => {
            setFavoritesOpen(false);
            setCartOpen(true);
          }}
          onFavoritesOpen={() => {
            setCartOpen(false);
            setFavoritesOpen(true);
          }}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
        />

        <main>
          <Routes>
            <Route
              path="/"
              element={
                <HomePage
                  products={products}
                  categories={categories}
                  onProductClick={setSelectedProduct}
                  onBuyNow={handleBuyNow}
                />
              }
            />
            <Route
              path="/catalog"
              element={
                <CatalogPage
                  products={products}
                  categories={categories}
                  searchQuery={searchQuery}
                  onSearchChange={setSearchQuery}
                  onProductClick={setSelectedProduct}
                  loading={loading}
                />
              }
            />
            <Route
              path="/category/:slug"
              element={
                <CategoryPage
                  products={products}
                  categories={categories}
                  searchQuery={searchQuery}
                  onSearchChange={setSearchQuery}
                  onProductClick={setSelectedProduct}
                  loading={loading}
                />
              }
            />
            <Route
              path="/product/:id"
              element={
                <ProductPage
                  products={products}
                  onProductClick={setSelectedProduct}
                  onBuyNow={handleBuyNow}
                />
              }
            />
            <Route
              path="/iphone-review"
              element={<IphoneReviewPage products={products} onBuyNow={handleBuyNow} />}
            />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/contacts" element={<ContactsPage />} />
            <Route
              path="/admin"
              element={
                <AdminPage
                  products={products}
                  categories={categories}
                  catalogSource={catalogSource}
                  onCatalogUpdated={loadCatalog}
                  ordersRefreshKey={ordersRefreshKey}
                />
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>

        <Footer />

        <CartDrawer
          open={cartOpen}
          onClose={() => setCartOpen(false)}
          onCheckout={handleCheckout}
        />
        <FavoritesDrawer
          open={favoritesOpen}
          onClose={() => setFavoritesOpen(false)}
          onProductClick={setSelectedProduct}
          products={products}
        />
        <ProductModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
          onBuyNow={handleBuyNow}
        />
        <CheckoutModal
          open={checkoutOpen}
          onClose={() => setCheckoutOpen(false)}
          onOrderCreated={() => setOrdersRefreshKey((k) => k + 1)}
        />
      </div>
    </BrowserRouter>
  );
}

export default function ShopApp() {
  return (
    <CartProvider>
      <FavoritesProvider>
        <ToastProvider>
          <AppContent />
        </ToastProvider>
      </FavoritesProvider>
    </CartProvider>
  );
}
