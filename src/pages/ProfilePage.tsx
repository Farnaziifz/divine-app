import { useState } from 'react';
import { LogOut } from 'lucide-react';
import { Button, Field, PageHeader, inputCls } from '../components/ui';
import { useToast } from '../components/Toast';
import { useAuth } from '../features/auth/AuthContext';
import { errorMessage } from '../lib/api';

export default function ProfilePage() {
  const { user, updateProfile, logout } = useAuth();
  const toast = useToast();
  const [name, setName] = useState(user?.name ?? '');
  const [lastName, setLastName] = useState(user?.lastName ?? '');
  const [saving, setSaving] = useState(false);

  const save = async () => {
    if (!name.trim()) return toast('اسمت رو وارد کن', 'error');
    setSaving(true);
    try {
      await updateProfile({ name: name.trim(), lastName: lastName.trim() || undefined });
      toast('ذخیره شد');
    } catch (e) {
      toast(errorMessage(e), 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <PageHeader title="پروفایل من" />
      <main className="space-y-5 px-4 py-4">
        <section className="space-y-4 rounded-3xl bg-surface p-5">
          <Field label="شمارهٔ موبایل"><input className={`${inputCls} dir-ltr bg-bg text-left`} value={user?.mobile ?? ''} disabled /></Field>
          <Field label="نام"><input className={inputCls} value={name} onChange={(e) => setName(e.target.value)} /></Field>
          <Field label="نام خانوادگی"><input className={inputCls} value={lastName} onChange={(e) => setLastName(e.target.value)} /></Field>
          <Button className="w-full" loading={saving} onClick={() => void save()}>ذخیره</Button>
        </section>
        <p className="px-2 text-xs leading-6 text-muted">این حساب همان حساب دیواین توست؛ سفارش‌ها، کیف پول و تخفیف‌هات در سایت و اپ یکی هستن.</p>
        <Button variant="danger" className="w-full" onClick={logout}><LogOut size={18} /> خروج از حساب</Button>
      </main>
    </>
  );
}
