import { createContext, useContext, useState, useCallback } from 'react';
import BASE_URL from '../utils/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('wolt_token') || null);
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem('wolt_user');
      return stored ? JSON.parse(stored) : null;
    } catch { return null; }
  });

  const loginUser = useCallback((jwt, userData) => {
    localStorage.setItem('wolt_token', jwt);
    localStorage.setItem('wolt_user', JSON.stringify(userData));
    setToken(jwt);
    setUser(userData);
  }, []);

  const logoutUser = useCallback(() => {
    localStorage.removeItem('wolt_token');
    localStorage.removeItem('wolt_user');
    setToken(null);
    setUser(null);
  }, []);

  /* Convenience: attach JWT and prepend BASE_URL to every fetch automatically */
  const authFetch = useCallback(async (url, options = {}) => {
    const headers = { ...(options.headers || {}) };
    if (!(options.body instanceof FormData)) {
      headers['Content-Type'] = 'application/json';
    }
    if (token) headers['Authorization'] = `Bearer ${token}`;
    
    // prepend BASE_URL only for /api paths
    const fullUrl = url.startsWith('/api') ? `${BASE_URL}${url}` : url;
    
    return fetch(fullUrl, { ...options, headers });
  }, [token]);

  return (
    <AuthContext.Provider value={{ token, user, loginUser, logoutUser, authFetch }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};