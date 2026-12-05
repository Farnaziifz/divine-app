import { useNavigate } from 'react-router-dom';
import { BarChart3, Heart, Layers, Shirt, Wallet } from 'lucide-react';
import { EmptyState, PageHeader, Spinner } from '../components/ui';
import { CATEGORIES, categoryLabel, colorHex, colorLabel } from '../lib/closet';
import { fa, toman } from '../lib/format';
import { ItemCard } from '../features/closet/ItemCard';
import { useClosetStats } from '../features/closet/hooks';

const Stat = ({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) => (
  <div className="rounded-2xl bg-surface p-4"><div className="mb-2 text-accent">{icon}</div><p className="text-lg font-bold">{value}</p><p className="text-[11px] text-muted">{label}</p></div>
);

export default function StatsPage() {
  const navigate = useNavigate();
  const { data: s, isLoading } = useClosetStats();

  if (isLoading) return <><PageHeader title="آمار کمد" /><div className="flex justify-center py-32"><Spinner className="h-8 w-8" /></div></>;
  if (!s || s.totalItems === 0) {
    return <><PageHeader title="آمار کمد" /><EmptyState icon={<BarChart3 size={28} />} title="هنوز آماری نیست" hint="بعد از اضافه کردن لباس‌ها، اینجا می‌بینی چی بیشتر می‌پوشی و چی فراموش شده." /></>;
  }

  const maxCat = Math.max(1, ...s.byCategory.map((c) => c.count));
  const maxColor = Math.max(1, ...s.topColors.map((c) => c.count));
  const order = (c: string | null) => CATEGORIES.findIndex((x) => x.value === c);

  return (
    <>
      <PageHeader title="آمار کمد" />
      <main className="space-y-6 px-4 py-4">
        <div className="grid grid-cols-2 gap-3">
          <Stat icon={<Shirt size={20} />} label="لباس در کمد" value={fa(s.totalItems)} />
          <Stat icon={<Layers size={20} />} label="ست ساخته‌شده" value={fa(s.outfits)} />
          <Stat icon={<Heart size={20} />} label="موردعلاقه" value={fa(s.favorites)} />
          <Stat icon={<Wallet size={20} />} label="ارزش ثبت‌شدهٔ کمد" value={s.totalValue ? toman(s.totalValue) : '—'} />
        </div>

        {s.unwornCount > 0 && (
          <section>
            <h2 className="mb-1 text-sm font-bold">فراموش‌شده‌ها</h2>
            <p className="mb-3 text-xs leading-6 text-muted">{fa(s.unwornCount)} لباس بیشتر از {fa(s.unwornAfterDays)} روزه توی کمدت هست و هنوز نپوشیدیشون. یه ست باهاشون بساز!</p>
            <div className="grid grid-cols-3 gap-2.5">{s.forgotten.map((i) => <ItemCard key={i.id} item={i} onClick={() => navigate(`/closet/${i.id}`)} />)}</div>
          </section>
        )}

        {s.mostWorn.length > 0 && (
          <section>
            <h2 className="mb-3 text-sm font-bold">بیشتر از همه می‌پوشی</h2>
            <div className="grid grid-cols-3 gap-2.5">{s.mostWorn.slice(0, 3).map((i) => <ItemCard key={i.id} item={i} onClick={() => navigate(`/closet/${i.id}`)} />)}</div>
          </section>
        )}

        <section className="rounded-3xl bg-surface p-4">
          <h2 className="mb-3 text-sm font-bold">دسته‌بندی‌ها</h2>
          <ul className="space-y-2.5">
            {[...s.byCategory].sort((a, b) => order(a.category) - order(b.category)).map((c) => (
              <li key={c.category ?? 'none'} className="flex items-center gap-3 text-sm">
                <span className="w-24 shrink-0 truncate">{categoryLabel(c.category)}</span>
                <div className="h-2 flex-1 rounded-full bg-bg"><div className="h-2 rounded-full bg-accent" style={{ width: `${(c.count / maxCat) * 100}%` }} /></div>
                <span className="w-8 text-left text-muted">{fa(c.count)}</span>
              </li>
            ))}
          </ul>
        </section>

        {s.topColors.length > 0 && (
          <section className="rounded-3xl bg-surface p-4">
            <h2 className="mb-3 text-sm font-bold">رنگ‌های کمد</h2>
            <ul className="space-y-2.5">
              {s.topColors.map((c) => (
                <li key={c.color} className="flex items-center gap-3 text-sm">
                  <span className="h-5 w-5 shrink-0 rounded-full border border-line" style={{ background: colorHex(c.color) }} />
                  <span className="w-20 shrink-0">{colorLabel(c.color)}</span>
                  <div className="h-2 flex-1 rounded-full bg-bg"><div className="h-2 rounded-full bg-gold" style={{ width: `${(c.count / maxColor) * 100}%` }} /></div>
                  <span className="w-8 text-left text-muted">{fa(c.count)}</span>
                </li>
              ))}
            </ul>
          </section>
        )}
      </main>
    </>
  );
}
