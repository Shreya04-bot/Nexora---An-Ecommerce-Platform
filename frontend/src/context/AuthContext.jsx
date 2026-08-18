import { createContext, useContext, useState, useCallback } from 'react';
import api from '../utils/api';

const AuthCtx = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('nexora_user') || 'null'));

  const save = (data) => { localStorage.setItem('nexora_user', JSON.stringify(data)); setUser(data); };

  const login = useCallback(async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    save(data); return data;
  }, []);

  const register = useCallback(async (payload) => {
    const { data } = await api.post('/auth/register', payload);
    save(data); return data;
  }, []);

  const logout = useCallback(() => { localStorage.removeItem('nexora_user'); setUser(null); }, []);

  const updateUser = useCallback((updates) => {
    const updated = { ...user, ...updates };
    save(updated);
  }, [user]);

  const isAdmin  = user?.role === 'admin';
  const isSeller = user?.role === 'seller' || isAdmin;
  const isCustomer = user?.role === 'customer';

  return (
    <AuthCtx.Provider value={{ user, login, register, logout, updateUser, isAdmin, isSeller, isCustomer }}>
      {children}
    </AuthCtx.Provider>
  );
}

export const useAuth = () => useContext(AuthCtx);
