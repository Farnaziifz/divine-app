import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Check, ShoppingBag } from 'lucide-react';
import { Button, EmptyState, PageHeader, Spinner } from '../components/ui';
import { useToast } from '../components/Toast';
import { assetUrl, errorMessage } from '../lib/api';
import { fa, formatJalali, toman } from '../lib/format';
import { closetService } from '../services/closet.service';
import { useImportable, useInvalidateCloset } from '../features/closet/hooks';

export default function ImportPage() {
  const navigate = useNavigate();
  const toast = useToast();
  const invalidate = useInvalidateCloset();
  const { data, isLoading } = useImportable();
  const [selected, setSelected] = useState<Set<string> | null>(null);
  const [busy, setBusy] = useState(false);

  const all = data ?? [];
  // پیش‌فرض: همه انتخاب‌شده
  const chosen = selected ?? new Set(all.map((i) => i.orderItemId));
  const toggle = (id: string) => {
    const next = new Set(chosen);
    if (next.has(id)) next.delete(id); else next.add(id);
    setSelected(next);
  };

  const submit = async () => {
    setBusy(true);
    try {
      const res = await closetService.importFromOrders([...chosen]);
      invalidate();
      toast(`${fa(res.data.length)} لباس به کمدت اضافه شد`);
      navigate('/closet', { replace: true });
    } catch (e) {
      toast(errorMessage(e), 'error');
      setBusy(false);
    }
  };

  return (
    <>
      <PageHeader title="خریدهای دیواین" right={<button onClick={() => navigate(-1)} className="rounded-full p-2 active:bg-accent-soft" aria-label="بازگشت"><ArrowRight size={22} /></button>} />
      <main className="px-4 py-4">
        {isLoading ? (
          <div className="flex justify-center py-24"><Spinner className="h-8 w-8" /></div>
        ) : all.length === 0 ? (
          <EmptyState icon={<ShoppingBag />} title="همهٔ خریدهات توی کمدت هست" hint="خریدهای جدید دیواین بعد از پرداخت اینجا نمایش داده می‌شن." />
        ) : (
          <>
            <p className="mb-3 text-sm leading-7 text-muted">این‌ها رو قبلاً از دیواین خریدی. عکس استودیویی‌شون آماده‌ست؛ انتخاب کن تا به کمدت اضافه بشن.</p>
            <ul className="space-y-2.5 pb-28">
              {all.map((i) => {
                const on = chosen.has(i.orderItemId);
                return (
                  <li key={i.orderItemId}>
                    <button onClick={() => toggle(i.orderItemId)} className={`flex w-full items-center gap-3 rounded-2xl bg-surface p-2.5 text-right ring-2 ${on ? 'ring-accent' : 'ring-transparent'}`}>
                      <div className="cutout-bg h-16 w-16 shrink-0 overflow-hidden rounded-xl">{i.image && <img src={assetUrl(i.image)} alt="" className="h-full w-full object-cover" />}</div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-bold">{i.title}</p>
                        <p className="text-xs text-muted">{formatJalali(i.purchasedAt.slice(0, 10))} · {toman(Math.round(i.unitPrice))}</p>
                      </div>
                      <span className={`flex h-6 w-6 items-center justify-center rounded-full border ${on ? 'border-accent bg-accent text-white' : 'border-line'}`}>{on && <Check size={14} />}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
            <div className="safe-bottom fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface px-4 py-3">
              <div className="mx-auto max-w-3xl"><Button className="w-full" loading={busy} disabled={chosen.size === 0} onClick={() => void submit()}>افزودن {fa(chosen.size)} مورد به کمد</Button></div>
            </div>
          </>
        )}
      </main>
    </>
  );
}
