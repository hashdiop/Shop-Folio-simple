import React, { createContext, useContext, useState, useCallback } from 'react';

const CART_KEY = 'shop_folio_cart';

const CartContext = createContext(null);

function loadCart() {
  try {
    const raw = localStorage.getItem(CART_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveCart(items) {
  localStorage.setItem(CART_KEY, JSON.stringify(items));
}

export function CartProvider({ children }) {
  const [cart, setCart] = useState(function () { return loadCart(); });

  const addToCart = useCallback((productId, quantity = 1) => {
    setCart((prev) => {
      const i = prev.findIndex((item) => item.productId === productId);
      let next;
      if (i >= 0) {
        next = [...prev];
        next[i].quantity = (next[i].quantity || 1) + quantity;
      } else {
        next = [...prev, { productId, quantity }];
      }
      saveCart(next);
      return next;
    });
  }, []);

  const updateQty = useCallback((productId, delta) => {
    setCart((prev) => {
      const i = prev.findIndex((item) => item.productId === productId);
      if (i < 0) return prev;
      const next = [...prev];
      next[i].quantity = (next[i].quantity || 1) + delta;
      if (next[i].quantity < 1) next.splice(i, 1);
      saveCart(next);
      return next;
    });
  }, []);

  const removeFromCart = useCallback((productId) => {
    setCart((prev) => {
      const next = prev.filter((item) => item.productId !== productId);
      saveCart(next);
      return next;
    });
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
    saveCart([]);
  }, []);

  const count = cart.reduce((sum, item) => sum + (item.quantity || 1), 0);

  return (
    <CartContext.Provider value={{ cart, addToCart, updateQty, removeFromCart, clearCart, count }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
