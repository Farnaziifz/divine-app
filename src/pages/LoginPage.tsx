import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useAuth } from '../features/auth/AuthContext';
import { authService } from '../services/auth.service';
import { errorMessage } from '../lib/api';
import { fa, toLatinDigits } from '../lib/format';
import { Button, Field, inputCls } from '../components/ui';

const OTP_LENGTH = 5;
const RESEND_SECONDS = 120;

export default function LoginPage() {
  const { isAuthenticated, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? '/closet';

  const [step, setStep] = useState<'mobile' | 'code'>('mobile');
  const [mobile, setMobile] = useState('');
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const codeRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const t = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [secondsLeft]);

  useEffect(() => {
    if (step === 'code') codeRef.current?.focus();
  }, [step]);

  if (isAuthenticated) return <Navigate to={from} replace />;

  const sendCode = async () => {
    const normalized = toLatinDigits(mobile).trim();
    if (!/^09\d{9}$/.test(normalized)) {
      setError('شماره موبایل باید ۱۱ رقم و با ۰۹ شروع بشه');
      return;
    }
    setLoading(true);
    setError('');
    try {
      await authService.sendOtp(normalized);
      setMobile(normalized);
      setCode('');
      setStep('code');
      setSecondsLeft(RESEND_SECONDS);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setLoading(false);
    }
  };

  const verify = async (value: string) => {
    setLoading(true);
    setError('');
    try {
      await login(mobile, value);
      navigate(from, { replace: true });
    } catch (e) {
      setError(errorMessage(e, 'کد وارد شده درست نیست'));
      setCode('');
      codeRef.current?.focus();
    } finally {
      setLoading(false);
    }
  };

  const onCodeChange = (raw: string) => {
    const digits = toLatinDigits(raw).replace(/\D/g, '').slice(0, OTP_LENGTH);
    setCode(digits);
    if (digits.length === OTP_LENGTH && !loading) void verify(digits);
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (step === 'mobile') void sendCode();
    else if (code.length === OTP_LENGTH) void verify(code);
  };

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center px-6 py-10">
      <div className="mb-10 text-center">
        <img src="/favicon.svg" alt="" className="mx-auto mb-4 h-14 w-14" />
        <h1 className="font-serif text-2xl font-bold tracking-wide">Divine Style</h1>
        <p className="mt-2 text-sm leading-7 text-muted">کمد دیجیتال تو؛ همهٔ لباس‌هات یک‌جا، با ست‌های آماده برای هر روز</p>
      </div>

      <form onSubmit={onSubmit} className="space-y-5 rounded-3xl bg-surface p-6 shadow-sm">
        {step === 'mobile' ? (
          <>
            <Field label="شمارهٔ موبایل" hint="با همین شماره در سایت دیواین هم وارد می‌شی؛ حساب‌ها یکی هستن.">
              <input
                className={`${inputCls} dir-ltr text-center tracking-widest`}
                type="tel"
                inputMode="numeric"
                autoComplete="tel"
                autoFocus
                placeholder="09123456789"
                value={mobile}
                onChange={(e) => setMobile(toLatinDigits(e.target.value).replace(/[^\d]/g, '').slice(0, 11))}
              />
            </Field>
            <Button type="submit" loading={loading} className="w-full">
              دریافت کد تأیید
            </Button>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={() => { setStep('mobile'); setError(''); }}
              className="flex items-center gap-1 text-sm text-muted"
            >
              <ArrowRight size={16} /> ویرایش شماره
            </button>
            <p className="text-sm leading-7">
              کد ۵ رقمی ارسال‌شده به <b className="dir-ltr inline-block">{mobile}</b> رو وارد کن.
            </p>
            <input
              ref={codeRef}
              className={`${inputCls} dir-ltr text-center text-2xl tracking-[0.6em]`}
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={OTP_LENGTH}
              placeholder="•••••"
              value={code}
              onChange={(e) => onCodeChange(e.target.value)}
              disabled={loading}
            />
            <Button type="submit" loading={loading} disabled={code.length !== OTP_LENGTH} className="w-full">
              ورود
            </Button>
            <button
              type="button"
              disabled={secondsLeft > 0 || loading}
              onClick={() => void sendCode()}
              className="w-full text-center text-sm text-accent disabled:text-muted"
            >
              {secondsLeft > 0 ? `ارسال مجدد کد تا ${fa(secondsLeft)} ثانیهٔ دیگه` : 'ارسال مجدد کد'}
            </button>
          </>
        )}
        {error && <p className="text-center text-sm text-danger" role="alert">{error}</p>}
      </form>

      <p className="mt-6 text-center text-xs leading-6 text-muted">
        با ورود، حساب دیواین تو ساخته می‌شه (اگر قبلاً نداشتی) و قوانین استفاده رو می‌پذیری.
      </p>
    </main>
  );
}
