import { useState } from 'react';
import { Button, Sheet } from '../../components/ui';
import { useToast } from '../../components/Toast';
import { errorMessage } from '../../lib/api';
import { formatJalali, todayIso } from '../../lib/format';
import { useCalendarMutations } from './hooks';

/** «این ست رو کی می‌پوشم؟» — امروز (ثبت پوشیدم)، فردا یا تاریخ دلخواه. */
export function ScheduleSheet({
  open,
  onClose,
  outfitId,
  initialDate,
}: {
  open: boolean;
  onClose: () => void;
  outfitId: string;
  initialDate?: string;
}) {
  const toast = useToast();
  const { create } = useCalendarMutations();
  const today = todayIso();
  const [date, setDate] = useState(initialDate ?? today);
  const isPast = date <= today;

  const addDays = (n: number) => {
    const d = new Date(`${today}T00:00:00Z`);
    d.setUTCDate(d.getUTCDate() + n);
    return d.toISOString().slice(0, 10);
  };

  const submit = async (status: 'PLANNED' | 'WORN') => {
    try {
      await create.mutateAsync({ date, outfitId, status });
      toast(status === 'WORN' ? 'ثبت شد؛ شمارندهٔ لباس‌ها بروز شد' : 'به تقویم اضافه شد');
      onClose();
    } catch (e) {
      toast(errorMessage(e), 'error');
    }
  };

  return (
    <Sheet open={open} onClose={onClose} title="برنامه‌ریزی ست">
      <div className="space-y-5 py-2">
        <div className="flex gap-2">
          {[{ l: 'امروز', d: today }, { l: 'فردا', d: addDays(1) }, { l: 'پس‌فردا', d: addDays(2) }].map((o) => (
            <button key={o.d} onClick={() => setDate(o.d)} className={`flex-1 rounded-2xl border py-3 text-sm ${date === o.d ? 'border-accent bg-accent text-white' : 'border-line bg-surface'}`}>{o.l}</button>
          ))}
        </div>
        <label className="block">
          <span className="mb-1.5 block text-[13px] font-bold">یا تاریخ دلخواه (میلادی)</span>
          <input type="date" value={date} onChange={(e) => e.target.value && setDate(e.target.value)} className="h-12 w-full rounded-2xl border border-line bg-surface px-4 dir-ltr" />
          <span className="mt-1 block text-xs text-muted">{formatJalali(date, true)}</span>
        </label>
        <div className="flex gap-3">
          <Button variant="secondary" className="flex-1" loading={create.isPending} onClick={() => void submit('PLANNED')}>برنامه‌ریزی</Button>
          {isPast && <Button className="flex-1" loading={create.isPending} onClick={() => void submit('WORN')}>پوشیدمش ✓</Button>}
        </div>
      </div>
    </Sheet>
  );
}
