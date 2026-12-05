import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../features/auth/AuthContext';
import { errorMessage } from '../lib/api';
import { Button, Field, inputCls } from '../components/ui';

/** بعد از اولین ورود (ثبت‌نام) نام را می‌گیریم تا پروفایل دیواین کامل باشد. */
export default function OnboardingPage() {
  const { user, updateProfile } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState(user?.name ?? '');
  const [lastName, setLastName] = useState(user?.lastName ?? '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return setError('اسمت رو وارد کن');
    setLoading(true);
    try {
      await updateProfile({ name: name.trim(), lastName: lastName.trim() || undefined });
      navigate('/closet', { replace: true });
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center px-6 py-10">
      <h1 className="text-2xl font-bold">خوش اومدی 👋</h1>
      <p className="mb-8 mt-2 text-sm leading-7 text-muted">فقط یه قدم مونده؛ اسمت رو بگو تا کمدت رو برات بسازیم.</p>
      <form onSubmit={submit} className="space-y-5 rounded-3xl bg-surface p-6 shadow-sm">
        <Field label="نام">
          <input className={inputCls} value={name} onChange={(e) => setName(e.target.value)} autoFocus autoComplete="given-name" />
        </Field>
        <Field label="نام خانوادگی (اختیاری)">
          <input className={inputCls} value={lastName} onChange={(e) => setLastName(e.target.value)} autoComplete="family-name" />
        </Field>
        {error && <p className="text-sm text-danger">{error}</p>}
        <Button type="submit" loading={loading} className="w-full">شروع کنیم</Button>
      </form>
    </main>
  );
}
