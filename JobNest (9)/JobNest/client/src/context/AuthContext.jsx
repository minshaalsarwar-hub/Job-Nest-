import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api, { markLoggedOut, markLoggedIn } from '../api/axios';

const AuthContext = createContext(null);

const ADMIN_PATH = import.meta.env.VITE_ADMIN_PATH || '/admin-sunset-river';

export const AuthProvider = ({ children }) => {
  const [user,    setUser]    = useState(null);
  const [loading, setLoading] = useState(true);

  // Simple rule:
  // - Token in localStorage → try /auth/me (interceptor auto-refreshes if expired)
  // - No token → not logged in, done immediately (no server call)
  const fetchMe = useCallback(async () => {
    const token = localStorage.getItem('jn_access_token');
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      const { data } = await api.get('/auth/me');
      setUser(data.user);
      markLoggedIn();
    } catch {
      localStorage.removeItem('jn_access_token');
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchMe(); }, [fetchMe]);

  const login = async (email, password) => {
    markLoggedIn();
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('jn_access_token', data.accessToken);
    setUser(data.user);
    return data.user;
  };

  const adminLogin = async (email, password) => {
    markLoggedIn();
    const { data } = await api.post('/auth/admin-login', { email, password });
    localStorage.setItem('jn_access_token', data.accessToken);
    setUser(data.user);
    return data.user;
  };

  const register = async (payload) => {
    markLoggedIn();
    const { data } = await api.post('/auth/register', payload);
    localStorage.setItem('jn_access_token', data.accessToken);
    setUser(data.user);
    return data.user;
  };

  const logout = async (isAdmin = false) => {
    markLoggedOut();
    try { await api.post('/auth/logout'); } catch {}
    localStorage.removeItem('jn_access_token');
    sessionStorage.clear();
    setUser(null);
    // Admin → back to admin login page; everyone else → home
    window.location.replace(isAdmin ? ADMIN_PATH : '/');
  };

  const updateUser = (updates) => setUser(prev => ({ ...prev, ...updates }));

  return (
    <AuthContext.Provider value={{
      user, loading, login, adminLogin, register, logout, updateUser, fetchMe
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be inside AuthProvider');
  return ctx;
};
