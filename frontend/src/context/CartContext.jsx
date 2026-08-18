import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../utils/api';
import { useAuth } from './AuthContext';

const CartCtx = createContext();

export function CartProvider({ children }) {
  const [cart, setCart] = useState({ items: [] });
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();

  const fetchCart = useCallback(async () => {
    if (!user) return setCart({ items: [] });
    try { setLoading(true); const { data } = await api.get('/cart'); setCart(data); }
    catch { setCart({ items: [] }); } finally { setLoading(false); }
  }, [user]);

  useEffect(() => { fetchCart(); }, [fetchCart]);

  const addToCart = async (productId, qty = 1) => {
    const { data } = await api.post('/cart', { productId, qty });
    setCart(data); return data;
  };

  const removeFromCart = async (productId) => {
    const { data } = await api.delete(`/cart/${productId}`);
    setCart(data);
  };

  const clearCart = async () => { await api.delete('/cart/clear'); setCart({ items: [] }); };

  const totalItems = cart.items?.reduce((a, i) => a + i.qty, 0) || 0;
  const totalPrice = cart.items?.reduce((a, i) => a + (i.price || 0) * i.qty, 0) || 0;

  return (
    <CartCtx.Provider value={{ cart, loading, addToCart, removeFromCart, clearCart, fetchCart, totalItems, totalPrice }}>
      {children}
    </CartCtx.Provider>
  );
}

export const useCart = () => useContext(CartCtx);
