import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { authService } from '../../services/auth.service';
import {
  clearSession,
  getStoredUser,
  getTokens,
  saveTokens,
  saveUser,
  type SessionUser,
} from '../../lib/session';

interface AuthState {
  user: SessionUser | null;
  isAuthenticated: boolean;
  login: (mobile: string, code: string) => Promise<SessionUser>;
  updateProfile: (data: { name: string; lastName?: string }) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [user, setUser] = useState<SessionUser | null>(() => (getTokens().accessToken ? getStoredUser() : null));

  const logout = useCallback(() => {
    clearSession();
    setUser(null);
    queryClient.clear();
  }, [queryClient]);

  // interceptor وقتی refresh شکست بخورد این رویداد را می‌فرستد
  useEffect(() => {
    window.addEventListener('divine:logout', logout);
    return () => window.removeEventListener('divine:logout', logout);
  }, [logout]);

  const login = useCallback(async (mobile: string, code: string) => {
    const res = await authService.verifyOtp(mobile, code);
    saveTokens(res.accessToken, res.refreshToken);
    saveUser(res.user);
    setUser(res.user);
    return res.user;
  }, []);

  const updateProfile = useCallback(async (data: { name: string; lastName?: string }) => {
    const updated = await authService.updateProfile(data);
    setUser((prev) => {
      const next = { ...(prev as SessionUser), name: updated.name, lastName: updated.lastName };
      saveUser(next);
      return next;
    });
  }, []);

  const value = useMemo<AuthState>(
    () => ({ user, isAuthenticated: !!user, login, updateProfile, logout }),
    [user, login, updateProfile, logout],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
