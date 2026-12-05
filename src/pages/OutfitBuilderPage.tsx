import { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowRight, X } from 'lucide-react';
import { Button, Chip, Field, PageHeader, Spinner, inputCls } from '../components/ui';
import { useToast } from '../components/Toast';
import { assetUrl, errorMessage } from '../lib/api';
import { CATEGORIES, OCCASION_SUGGESTIONS, itemTitle, type ClosetCategory, type ClosetItem } from '../lib/closet';
import { fa } from '../lib/format';
import { ItemCard } from '../features/closet/ItemCard';
import { useItems } from '../features/closet/hooks';
import type { Outfit } from '../services/closet.service';
import { useOutfit, useSaveOutfit } from '../features/outfits/hooks';

const MIN_ITEMS = 2;
const MAX_ITEMS = 12;

/** ساخت/ویرایش ست: لباس‌ها را از کمد انتخاب می‌کنی؛ ترتیب انتخاب = ترتیب نمایش. */
export default function OutfitBuilderPage() {
  const { id } = useParams();
  const existing = useOutfit(id ?? '', !!id);
  if (id && existing.isLoading) return <div className="flex justify-center py-32"><Spinner className="h-8 w-8" /></div>;
  // key: با تغییر ست، state فرم از نو مقداردهی می‌شود (بدون setState داخل effect)
  return <OutfitBuilderForm key={id ?? 'new'} id={id} initial={existing.data} />;
}

function OutfitBuilderForm({ id, initial }: { id?: string; initial?: Outfit }) {
  const editing = !!id;
  const navigate = useNavigate();
  const toast = useToast();
  const save = useSaveOutfit(id);

  const [category, setCategory] = useState<ClosetCategory | undefined>();
  const [picked, setPicked] = useState<ClosetItem[]>(initial?.items ?? []);
  const [name, setName] = useState(initial?.name ?? '');
  const [occasion, setOccasion] = useState(initial?.occasion ?? '');

  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading } = useItems({ category, sort: 'newest' });
  const items = data?.pages.flatMap((p) => p.data) ?? [];
  const pickedIds = useMemo(() => new Set(picked.map((p) => p.id)), [picked]);

  const toggle = (item: ClosetItem) => {
    if (pickedIds.has(item.id)) return setPicked((p) => p.filter((x) => x.id !== item.id));
    if (picked.length >= MAX_ITEMS) return toast(`حداکثر ${fa(MAX_ITEMS)} لباس توی یه ست`, 'error');
    setPicked((p) => [...p, item]);
  };

  const submit = async () => {
    if (picked.length < MIN_ITEMS) return toast(`حداقل ${fa(MIN_ITEMS)} لباس انتخاب کن`, 'error');
    if (!name.trim()) return toast('یه اسم برای ست بذار', 'error');
    try {
      const outfit = await save.mutateAsync({ name: name.trim(), occasion: occasion.trim(), itemIds: picked.map((p) => p.id) });
      toast('ست ذخیره شد');
      navigate(`/outfits/${outfit.id}`, { replace: true });
    } catch (e) {
      toast(errorMessage(e), 'error');
    }
  };

  return (
    <>
      <PageHeader title={editing ? 'ویرایش ست' : 'ست جدید'} right={<button onClick={() => navigate(-1)} className="rounded-full p-2 active:bg-accent-soft" aria-label="بازگشت"><ArrowRight size={22} /></button>} />

      <section className="sticky top-14 z-10 border-b border-line/60 bg-bg/95 px-4 py-3 backdrop-blur">
        {picked.length === 0 ? (
          <p className="py-3 text-center text-sm text-muted">لباس‌ها رو از پایین انتخاب کن (حداقل {fa(MIN_ITEMS)} تا)</p>
        ) : (
          <ul className="no-scrollbar flex gap-2 overflow-x-auto">
            {picked.map((i) => (
              <li key={i.id} className="cutout-bg relative h-20 w-20 shrink-0 overflow-hidden rounded-xl">
                <img src={assetUrl(i.thumbUrl ?? i.imageUrl)} alt={itemTitle(i)} className="h-full w-full object-contain p-1" />
                <button onClick={() => toggle(i)} aria-label="حذف از ست" className="absolute left-1 top-1 rounded-full bg-black/60 p-0.5 text-white"><X size={12} /></button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="no-scrollbar flex gap-2 overflow-x-auto px-4 py-3">
        <Chip active={!category} onClick={() => setCategory(undefined)}>همه</Chip>
        {CATEGORIES.map((c) => <Chip key={c.value} active={category === c.value} onClick={() => setCategory(c.value)}>{c.label}</Chip>)}
      </div>

      <main className="px-4 pb-6">
        {isLoading ? (
          <div className="flex justify-center py-16"><Spinner /></div>
        ) : items.length === 0 ? (
          <p className="py-12 text-center text-sm text-muted">لباسی توی این دسته نیست</p>
        ) : (
          <div className="grid grid-cols-3 gap-2.5">
            {items.map((i) => <ItemCard key={i.id} item={i} selected={pickedIds.has(i.id)} onClick={() => toggle(i)} />)}
          </div>
        )}
        {hasNextPage && <Button variant="ghost" className="mt-3 w-full" loading={isFetchingNextPage} onClick={() => void fetchNextPage()}>نمایش بیشتر</Button>}

        <div className="mt-6 space-y-4 rounded-3xl bg-surface p-4">
          <Field label="اسم ست"><input className={inputCls} value={name} maxLength={80} placeholder="مثلاً ست اداری پاییزی" onChange={(e) => setName(e.target.value)} /></Field>
          <Field label="مناسبت (اختیاری)">
            <input className={inputCls} value={occasion} maxLength={40} onChange={(e) => setOccasion(e.target.value)} />
            <div className="mt-2 flex flex-wrap gap-2">{OCCASION_SUGGESTIONS.map((o) => <Chip key={o} active={occasion === o} onClick={() => setOccasion(o)}>{o}</Chip>)}</div>
          </Field>
          <Button className="w-full" loading={save.isPending} onClick={() => void submit()}>ذخیرهٔ ست ({fa(picked.length)} لباس)</Button>
        </div>
      </main>
    </>
  );
}
