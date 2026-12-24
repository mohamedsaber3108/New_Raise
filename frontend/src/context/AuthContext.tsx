// src/context/AuthContext.tsx
// JWT-based auth context — replaces all Supabase auth logic.
// On app load: silently tries to refresh token via httpOnly cookie.
// Exposes user, loading, isAdmin, login, register, logout helpers.

import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import api, { setAccessToken, clearAccessToken } from '@/lib/api';

export interface AuthUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  emailVerified: boolean;
  avatarUrl?: string | null;
}

interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  isAdmin: boolean;
  login: (email: string, password: string, rememberMe?: boolean) => Promise<void>;
  register: (firstName: string, lastName: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  // On mount: try to restore session via refresh-token cookie
  useEffect(() => {
    const restoreSession = async () => {
      try {
        const { data } = await api.post('/auth/refresh-token', {}, { withCredentials: true });
        const token = data.data.accessToken;
        setAccessToken(token);
        const me = await api.get('/users/me', {
          headers: { Authorization: `Bearer ${token}` },
        });
        setUser(me.data.data);
      } catch {
        // No valid session — stay logged out
        clearAccessToken();
      } finally {
        setLoading(false);
      }
    };
    restoreSession();

    // Listen for forced logout (token refresh failed)
    const handleForceLogout = () => { setUser(null); clearAccessToken(); };
    window.addEventListener('auth:logout', handleForceLogout);
    return () => window.removeEventListener('auth:logout', handleForceLogout);
  }, []);

  const login = useCallback(async (email: string, password: string, rememberMe = false) => {
    const { data } = await api.post('/auth/login', { email, password, remember_me: rememberMe });
    setAccessToken(data.data.accessToken);
    setUser(data.data.user);
  }, []);

  const register = useCallback(async (firstName: string, lastName: string, email: string, password: string) => {
    await api.post('/auth/register', {
      first_name: firstName,
      last_name: lastName,
      email,
      password,
    });
    // Don't auto-login — require email verification
  }, []);

  const logout = useCallback(async () => {
    try { await api.post('/auth/logout'); } catch { /* signing out locally anyway */ }
    clearAccessToken();
    setUser(null);
  }, []);

  const refreshUser = useCallback(async () => {
    const { data } = await api.get('/users/me');
    setUser(data.data);
  }, []);

  const isAdmin = user?.role === 'moderator' || user?.role === 'admin' || user?.role === 'super_admin';

  return (
    <AuthContext.Provider value={{ user, loading, isAdmin, login, register, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuthContext = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuthContext must be used inside AuthProvider');
  return ctx;
};
