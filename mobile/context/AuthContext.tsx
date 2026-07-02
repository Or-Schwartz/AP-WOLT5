import { createContext, useContext, useState, useCallback, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import BASE_URL from '../utils/api';

type User = {
  id: string;
  username: string;
  displayName: string;
  role: string;
  profilePicture?: string;
};

type AuthContextType = {
  token: string | null;
  user: User | null;
  isLoading: boolean;
  loginUser: (jwt: string, userData: User) => Promise<void>;
  logoutUser: () => Promise<void>;
  authFetch: (url: string, options?: RequestInit) => Promise<Response>;
};

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const storedToken = await AsyncStorage.getItem('wolt_token');
        const storedUser = await AsyncStorage.getItem('wolt_user');
        if (storedToken) setToken(storedToken);
        if (storedUser) setUser(JSON.parse(storedUser));
      } catch (e) {
        console.warn('Failed to load auth state', e);
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

  const loginUser = useCallback(async (jwt: string, userData: User) => {
    await AsyncStorage.setItem('wolt_token', jwt);
    await AsyncStorage.setItem('wolt_user', JSON.stringify(userData));
    setToken(jwt);
    setUser(userData);
  }, []);

  const logoutUser = useCallback(async () => {
    await AsyncStorage.removeItem('wolt_token');
    await AsyncStorage.removeItem('wolt_user');
    setToken(null);
    setUser(null);
  }, []);

  const authFetch = useCallback(
    async (url: string, options: RequestInit = {}) => {
      const headers: Record<string, string> = { ...((options.headers as Record<string, string>) || {}) };
      if (!(options.body instanceof FormData)) {
        headers['Content-Type'] = 'application/json';
      }
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;}
      const fullUrl = url.startsWith('/api') ? `${BASE_URL}${url}` : url;
      return fetch(fullUrl, { ...options, headers });
    },
    [token]
  );

  return (
    <AuthContext.Provider value={{ token, user, isLoading, loginUser, logoutUser, authFetch }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};