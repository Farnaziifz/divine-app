import { Check } from 'lucide-react';
import {
  CATEGORIES,
  COLORS,
  OCCASION_SUGGESTIONS,
  SEASONS,
  type ClosetCategory,
  type ClosetSeason,
} from '../../lib/closet';
import { toLatinDigits } from '../../lib/format';
import { Chip, Field, inputCls } from '../../components/ui';
import type { ItemFields } from '../../services/closet.service';

const MAX_COLORS = 3;

export function ItemForm({ value, onChange }: { value: ItemFields; onChange: (v: ItemFields) => void }) {
  const set = <K extends keyof ItemFields>(key: K, v: ItemFields[K]) => onChange({ ...value, [key]: v });
  const toggle = <T extends string>(list: T[] | undefined, item: T, max = Infinity): T[] => {
    const cur = list ?? [];
    if (cur.includes(item)) return cur.filter((x) => x !== item);
    return cur.length >= max ? cur : [...cur, item];
  };

  return (
    <div className="space-y-5">
      <Field label="اسم (اختیاری)">
        <input className={inputCls} value={value.name ?? ''} maxLength={80} placeholder="مثلاً مانتو کتان مشکی" onChange={(e) => set('name', e.target.value)} />
      </Field>

      <Field label="دسته‌بندی">
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((c) => (
            <Chip key={c.value} active={value.category === c.value} onClick={() => set('category', c.value as ClosetCategory)}>
              {c.label}
            </Chip>
          ))}
        </div>
      </Field>

      <Field label="رنگ" hint={`تا ${MAX_COLORS} رنگ`}>
        <div className="flex flex-wrap gap-3">
          {COLORS.map((c) => {
            const on = value.colors?.includes(c.value);
            return (
              <button
                key={c.value}
                type="button"
                title={c.label}
                aria-label={c.label}
                aria-pressed={on}
                onClick={() => set('colors', toggle(value.colors, c.value, MAX_COLORS))}
                className={`relative h-9 w-9 rounded-full border-2 transition ${on ? 'border-accent scale-110' : 'border-line'}`}
                style={{ background: c.hex }}
              >
                {on && <Check size={16} className={`absolute inset-0 m-auto ${['white', 'yellow', 'beige', 'silver', 'pink'].includes(c.value) ? 'text-ink' : 'text-white'}`} />}
              </button>
            );
          })}
        </div>
      </Field>

      <Field label="فصل">
        <div className="flex flex-wrap gap-2">
          {SEASONS.map((s) => (
            <Chip key={s.value} active={value.seasons?.includes(s.value)} onClick={() => set('seasons', toggle<ClosetSeason>(value.seasons, s.value))}>
              {s.label}
            </Chip>
          ))}
        </div>
      </Field>

      <Field label="مناسبت">
        <div className="flex flex-wrap gap-2">
          {OCCASION_SUGGESTIONS.map((o) => (
            <Chip key={o} active={value.occasions?.includes(o)} onClick={() => set('occasions', toggle(value.occasions, o, 8))}>
              {o}
            </Chip>
          ))}
        </div>
      </Field>

      <div className="grid grid-cols-2 gap-3">
        <Field label="برند">
          <input className={inputCls} value={value.brand ?? ''} maxLength={60} onChange={(e) => set('brand', e.target.value)} />
        </Field>
        <Field label="سایز">
          <input className={`${inputCls} dir-ltr`} value={value.size ?? ''} maxLength={20} onChange={(e) => set('size', e.target.value)} />
        </Field>
      </div>

      <Field label="قیمت خرید (تومان)" hint="برای محاسبهٔ «هزینه به ازای هر بار پوشیدن»">
        <input
          className={`${inputCls} dir-ltr`}
          inputMode="numeric"
          value={value.purchasePrice ?? ''}
          onChange={(e) => {
            const digits = toLatinDigits(e.target.value).replace(/\D/g, '');
            set('purchasePrice', digits ? Math.min(Number(digits), 2_000_000_000) : undefined);
          }}
        />
      </Field>

      <Field label="یادداشت">
        <textarea className={`${inputCls} h-24 py-3`} value={value.notes ?? ''} maxLength={500} onChange={(e) => set('notes', e.target.value)} />
      </Field>
    </div>
  );
}
