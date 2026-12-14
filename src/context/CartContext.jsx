import { createContext, useContext, useCallback } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';

const CartContext = createContext();

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useLocalStorage('texnoshop-cart', []);

  const getCartKey = (product) =>
    product.cartKey || `${product.id}${product.variantLabel ? `-${product.variantLabel}` : ''}`;

  const addToCart = useCallback(
    (product) => {
      const key = getCartKey(product);
      setCartItems((prev) => {
        const existing = prev.find((item) => getCartKey(item) === key);
        if (existing) {
          return prev.map((item) =>
            getCartKey(item) === key
              ? { ...item, quantity: item.quantity + 1 }
              : item
          );
        }
        return [...prev, { ...product, cartKey: key, quantity: 1 }];
      });
    },
    [setCartItems]
  );

  const removeFromCart = useCallback(
    (cartKeyOrId) => {
      setCartItems((prev) =>
        prev.filter((item) => getCartKey(item) !== String(cartKeyOrId) && item.id !== cartKeyOrId)
      );
    },
    [setCartItems]
  );

  const updateQuantity = useCallback(
    (cartKeyOrId, newQuantity) => {
      const target = String(cartKeyOrId);
      if (newQuantity < 1) {
        setCartItems((prev) =>
          prev.filter((item) => getCartKey(item) !== target && item.id !== cartKeyOrId)
        );
        return;
      }
      setCartItems((prev) =>
        prev.map((item) =>
          getCartKey(item) === target || item.id === cartKeyOrId
            ? { ...item, quantity: newQuantity }
            : item
        )
      );
    },
    [setCartItems]
  );

  const clearCart = useCallback(() => {
    setCartItems([]);
  }, [setCartItems]);

  const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        totalItems,
        totalPrice,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
