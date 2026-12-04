import { useState, useEffect } from 'react';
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
import ProductPage from './pages/ProductPage';
import IphoneReviewPage from './pages/IphoneReviewPage';
import AboutPage from './pages/AboutPage';
import ContactsPage from './pages/ContactsPage';
import defaultProducts from './data/products';
import { supabase } from './utils/supabase';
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

  useEffect(() => {
    initTelegramMiniApp();

    async function fetchProducts() {
      try {
        const { data, error } = await supabase
          .from('products')
          .select('*')
          .order('id', { ascending: true });
        // Используем строки из Supabase только если там уже расширенная схема (images & variants),
        // иначе сохраняем богатый каталог с конфигуратором iPhone и мульти-галереями
        if (!error && data && data.length > 0 && Array.isArray(data[0].images)) {
          const mapped = data.map((item) => ({
            ...item,
            oldPrice: item.old_price !== undefined ? item.old_price : item.oldPrice,
            topOfWeek: item.top_of_week !== undefined ? item.top_of_week : item.topOfWeek,
            isConfigurable: item.is_configurable !== undefined ? item.is_configurable : item.isConfigurable,
          }));
          setProducts(mapped);
        } else {
          setProducts(defaultProducts);
        }
      } catch (err) {
        console.warn('Fallback to local products:', err);
        setProducts(defaultProducts);
      } finally {
        setTimeout(() => setLoading(false), 350);
      }
    }

    fetchProducts();
  }, []);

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
                  searchQuery={searchQuery}
                  onSearchChange={setSearchQuery}
                  onProductClick={setSelectedProduct}
                  loading={loading}
                />
              }
            />
            <Route
              path="/catalog"
              element={
                <CatalogPage
                  products={products}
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
                />
              }
            />
            <Route
              path="/iphone-review"
              element={<IphoneReviewPage products={products} />}
            />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/contacts" element={<ContactsPage />} />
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
        />
        <CheckoutModal
          open={checkoutOpen}
          onClose={() => setCheckoutOpen(false)}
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
