export interface SessionUser {
  id: string;
  mobile: string;
  name: string | null;
  lastName: string | null;
  role: string;
}

const KEYS = { access: 'divine.accessToken', refresh: 'divine.refreshToken', user: 'divine.user' };

export const getTokens = () => ({
  accessToken: localStorage.getItem(KEYS.access),
  refreshToken: localStorage.getItem(KEYS.refresh),
});

export const saveTokens = (accessToken: string, refreshToken: string) => {
  localStorage.setItem(KEYS.access, accessToken);
  localStorage.setItem(KEYS.refresh, refreshToken);
};

export const getStoredUser = (): SessionUser | null => {
  try {
    const raw = localStorage.getItem(KEYS.user);
    return raw ? (JSON.parse(raw) as SessionUser) : null;
  } catch {
    return null;
  }
};

export const saveUser = (user: SessionUser) => localStorage.setItem(KEYS.user, JSON.stringify(user));

export const clearSession = () => Object.values(KEYS).forEach((k) => localStorage.removeItem(k));
