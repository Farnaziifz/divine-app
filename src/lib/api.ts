import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios';
import { clearSession, getTokens, saveTokens } from './session';

function normalizeBaseUrl(input: string): string {
  const trimmed = input.trim();
  if (!trimmed) throw new Error('VITE_API_URL is required');
  const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `http://${trimmed}`;
  return withProtocol.replace(/\/+$/, '');
}

export const API_BASE_URL = normalizeBaseUrl((import.meta.env.VITE_API_URL as string | undefined) ?? '');

/** مسیرهای `/upload/...` نسبی‌اند و باید به آدرس API وصل شوند. */
export function assetUrl(path: string | null | undefined): string | undefined {
  if (!path) return undefined;
  if (/^(https?:|blob:|data:)/.test(path)) return path;
  return `${API_BASE_URL}${path.startsWith('/') ? '' : '/'}${path}`;
}

export const api = axios.create({ baseURL: API_BASE_URL });

api.interceptors.request.use((config) => {
  const { accessToken } = getTokens();
  if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`;
  return config;
});

/**
 * refresh token در هر بار استفاده rotate می‌شود؛ اگر چند درخواست هم‌زمان 401 بگیرند و هرکدام
 * جداگانه refresh بزنند، همه به‌جز اولی با توکن باطل‌شده رد می‌شوند و کاربر بیرون پرت می‌شود.
 * پس همهٔ درخواست‌ها منتظر یک refresh مشترک می‌مانند.
 */
let refreshing: Promise<string> | null = null;

async function refreshAccessToken(): Promise<string> {
  const { refreshToken } = getTokens();
  if (!refreshToken) throw new Error('no refresh token');
  const res = await axios.post<{ accessToken: string; refreshToken: string }>(
    `${API_BASE_URL}/auth/refresh`,
    {},
    { headers: { Authorization: `Bearer ${refreshToken}` } },
  );
  saveTokens(res.data.accessToken, res.data.refreshToken);
  return res.data.accessToken;
}

type RetriableConfig = InternalAxiosRequestConfig & { _retry?: boolean };

api.interceptors.response.use(
  (res) => res,
  async (error: AxiosError) => {
    const original = error.config as RetriableConfig | undefined;
    if (error.response?.status !== 401 || !original || original._retry) {
      return Promise.reject(error);
    }
    original._retry = true;
    try {
      refreshing ??= refreshAccessToken().finally(() => {
        refreshing = null;
      });
      const token = await refreshing;
      original.headers.Authorization = `Bearer ${token}`;
      return api(original);
    } catch (refreshError) {
      clearSession();
      window.dispatchEvent(new Event('divine:logout'));
      return Promise.reject(refreshError);
    }
  },
);

/** پیام خطای فارسی بک‌اند (message رشته یا آرایهٔ ValidationPipe). */
export function errorMessage(err: unknown, fallback = 'مشکلی پیش اومد. دوباره تلاش کن'): string {
  const data = (err as AxiosError<{ message?: string | string[] }>)?.response?.data;
  const msg = data?.message;
  if (Array.isArray(msg)) return msg[0] ?? fallback;
  if (typeof msg === 'string' && msg) return msg;
  if ((err as AxiosError)?.code === 'ERR_NETWORK') return 'اتصال اینترنت برقرار نیست';
  return fallback;
}
