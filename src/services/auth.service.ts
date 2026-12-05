import { api } from '../lib/api';
import type { SessionUser } from '../lib/session';

export interface VerifyResponse {
  accessToken: string;
  refreshToken: string;
  user: SessionUser;
}

export const authService = {
  sendOtp: async (mobile: string): Promise<{ message: string; expiresAt: string }> =>
    (await api.post('/auth/otp', { mobile })).data,

  /** source=APP فقط برای آمار؛ حساب ساخته‌شده همان حساب واحد دیواین است (مثل ثبت‌نام در سایت). */
  verifyOtp: async (mobile: string, code: string): Promise<VerifyResponse> =>
    (await api.post('/auth/verify', { mobile, code, source: 'APP' })).data,

  getProfile: async (): Promise<SessionUser> => (await api.get('/user/profile')).data,

  updateProfile: async (data: { name?: string; lastName?: string }): Promise<SessionUser> =>
    (await api.put('/user/profile', data)).data,
};
