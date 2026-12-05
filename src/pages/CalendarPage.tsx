import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, ChevronLeft, ChevronRight, Plus, Trash2 } from 'lucide-react';
import { Button, PageHeader, Sheet, Spinner } from '../components/ui';
import { useToast } from '../components/Toast';
import { errorMessage } from '../lib/api';
import {
  JALALI_MONTHS,
  WEEKDAYS_SHORT,
  fa,
  formatJalali,
  isoToJalali,
  jalaliMonthGrid,
  jalaliToIso,
  shiftJalaliMonth,
  todayIso,
} from '../lib/format';
import type { CalendarEntry } from '../services/closet.service';
import { OutfitCollage } from '../features/outfits/OutfitCollage';
import { useCalendar, useCalendarMutations, useOutfits } from '../features/outfits/hooks';
import { jalaaliMonthLength } from 'jalaali-js';

export default function CalendarPage() {
  const navigate = useNavigate();
  const toast = useToast();
  const today = todayIso();
  const t = isoToJalali(today);
  const [{ jy, jm }, setMonth] = useState({ jy: t.jy, jm: t.jm });
  const [selected, setSelected] = useState<string | null>(null);
  const [picking, setPicking] = useState(false);

  const grid = useMemo(() => jalaliMonthGrid(jy, jm), [jy, jm]);
  const from = jalaliToIso(jy, jm, 1);
  const to = jalaliToIso(jy, jm, jalaaliMonthLength(jy, jm));
  const { data, isLoading } = useCalendar(from, to);
  const mutations = useCalendarMutations();

  const byDate = useMemo(() => {
    const map = new Map<string, CalendarEntry[]>();
    for (const e of data?.data ?? []) map.set(e.date, [...(map.get(e.date) ?? []), e]);
    return map;
  }, [data]);

  const dayEntries = selected ? byDate.get(selected) ?? [] : [];
  const canWear = !!selected && selected <= today;

  const run = async (fn: () => Promise<unknown>, ok?: string) => {
    try {
      await fn();
      if (ok) toast(ok);
    } catch (e) {
      toast(errorMessage(e), 'error');
    }
  };

  return (
    <>
      <PageHeader title="تقویم استایل" />
      <main className="px-4 py-4">
        <div className="mb-3 flex items-center justify-between">
          <button onClick={() => setMonth((m) => shiftJalaliMonth(m.jy, m.jm, 1))} aria-label="ماه بعد" className="rounded-full p-2 active:bg-accent-soft"><ChevronRight size={22} /></button>
          <h2 className="text-base font-bold">{JALALI_MONTHS[jm - 1]} {fa(jy).replace(/٬/g, '')}</h2>
          <button onClick={() => setMonth((m) => shiftJalaliMonth(m.jy, m.jm, -1))} aria-label="ماه قبل" className="rounded-full p-2 active:bg-accent-soft"><ChevronLeft size={22} /></button>
        </div>

        <div className="rounded-3xl bg-surface p-3 shadow-sm">
          <div className="mb-1 grid grid-cols-7 text-center text-[11px] text-muted">{WEEKDAYS_SHORT.map((d) => <div key={d} className="py-1">{d}</div>)}</div>
          <div className="relative grid grid-cols-7 gap-y-1">
            {isLoading && <div className="absolute inset-0 z-10 flex items-center justify-center bg-surface/60"><Spinner /></div>}
            {grid.flat().map((iso, idx) => {
              if (!iso) return <div key={idx} />;
              const entries = byDate.get(iso) ?? [];
              const worn = entries.some((e) => e.status === 'WORN');
              const isToday = iso === today;
              return (
                <button key={iso} onClick={() => setSelected(iso)} className={`mx-auto flex h-11 w-11 flex-col items-center justify-center rounded-2xl text-sm transition active:bg-accent-soft ${isToday ? 'border border-accent font-bold' : ''} ${selected === iso ? 'bg-accent text-white' : ''}`}>
                  {fa(isoToJalali(iso).jd)}
                  <span className="mt-0.5 flex h-1.5 gap-0.5">
                    {entries.length > 0 && <span className={`h-1.5 w-1.5 rounded-full ${worn ? 'bg-green-500' : 'bg-gold'}`} />}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
        <p className="mt-3 flex items-center gap-4 text-xs text-muted"><span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-gold" /> برنامه‌ریزی‌شده</span><span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-green-500" /> پوشیده‌شده</span></p>
      </main>

      <Sheet
        open={!!selected && !picking}
        onClose={() => setSelected(null)}
        title={selected ? formatJalali(selected, true) : ''}
        footer={<Button className="w-full" onClick={() => setPicking(true)}><Plus size={18} /> افزودن ست به این روز</Button>}
      >
        {dayEntries.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted">برای این روز ستی ثبت نشده</p>
        ) : (
          <ul className="space-y-3 py-2">
            {dayEntries.map((e) => (
              <li key={e.id} className="flex items-center gap-3 rounded-2xl bg-bg p-2.5">
                <button onClick={() => navigate(`/outfits/${e.outfit.id}`)} className="h-16 w-16 shrink-0 overflow-hidden rounded-xl"><OutfitCollage items={e.outfit.items} className="h-full w-full" /></button>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold">{e.outfit.name}</p>
                  <p className={`text-xs ${e.status === 'WORN' ? 'text-green-600' : 'text-muted'}`}>{e.status === 'WORN' ? 'پوشیده‌شده ✓' : 'برنامه‌ریزی‌شده'}</p>
                </div>
                {canWear && (
                  <button
                    aria-label={e.status === 'WORN' ? 'برگردان به برنامه‌ریزی' : 'ثبت پوشیدم'}
                    onClick={() => void run(() => mutations.update.mutateAsync({ id: e.id, status: e.status === 'WORN' ? 'PLANNED' : 'WORN' }))}
                    className={`rounded-full p-2.5 ${e.status === 'WORN' ? 'bg-green-100 text-green-700' : 'bg-accent-soft text-accent'}`}
                  ><Check size={18} /></button>
                )}
                <button aria-label="حذف" onClick={() => void run(() => mutations.remove.mutateAsync(e.id), 'حذف شد')} className="rounded-full p-2.5 text-danger active:bg-danger/10"><Trash2 size={18} /></button>
              </li>
            ))}
          </ul>
        )}
      </Sheet>

      <OutfitPicker
        open={picking}
        onClose={() => setPicking(false)}
        onPick={async (outfitId) => {
          if (!selected) return;
          await run(() => mutations.create.mutateAsync({ date: selected, outfitId }), 'به تقویم اضافه شد');
          setPicking(false);
        }}
        onCreate={() => navigate('/outfits/new')}
      />
    </>
  );
}

function OutfitPicker({ open, onClose, onPick, onCreate }: { open: boolean; onClose: () => void; onPick: (id: string) => void; onCreate: () => void }) {
  const { data, isLoading } = useOutfits();
  const outfits = data?.data ?? [];
  return (
    <Sheet open={open} onClose={onClose} title="کدوم ست؟">
      {isLoading ? (
        <div className="flex justify-center py-10"><Spinner /></div>
      ) : outfits.length === 0 ? (
        <div className="space-y-4 py-8 text-center"><p className="text-sm text-muted">هنوز ستی نساختی</p><Button onClick={onCreate}>ساخت ست</Button></div>
      ) : (
        <ul className="grid grid-cols-2 gap-3 py-2">
          {outfits.map((o) => (
            <li key={o.id}>
              <button onClick={() => onPick(o.id)} className="w-full overflow-hidden rounded-2xl bg-bg text-right active:scale-[0.98]">
                <OutfitCollage items={o.items} className="aspect-square" />
                <p className="truncate px-3 py-2 text-[13px] font-bold">{o.name}</p>
              </button>
            </li>
          ))}
        </ul>
      )}
    </Sheet>
  );
}
