import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowRight, Heart, Pencil, RefreshCw, Trash2 } from 'lucide-react';
import { Button, EmptyState, PageHeader, Sheet, Spinner } from '../components/ui';
import { useToast } from '../components/Toast';
import { assetUrl, errorMessage } from '../lib/api';
import {
  categoryLabel,
  colorHex,
  colorLabel,
  isProcessing,
  itemTitle,
  seasonLabel,
} from '../lib/closet';
import { fa, formatJalali, toman } from '../lib/format';
import { closetService, type ItemFields } from '../services/closet.service';
import { ItemForm } from '../features/closet/ItemForm';
import { useDeleteItem, useInvalidateCloset, useItem, useUpdateItem } from '../features/closet/hooks';

export default function ItemDetailPage() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { data: item, isLoading, isError } = useItem(id);
  const update = useUpdateItem();
  const remove = useDeleteItem();
  const invalidate = useInvalidateCloset();
  const [editing, setEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [draft, setDraft] = useState<ItemFields>({});

  if (isLoading) return <div className="flex justify-center py-32"><Spinner className="h-8 w-8" /></div>;
  if (isError || !item) {
    return <EmptyState icon={<Trash2 />} title="این لباس پیدا نشد" action={<Button variant="secondary" onClick={() => navigate('/closet')}>بازگشت به کمد</Button>} />;
  }

  const startEdit = () => {
    setDraft({
      name: item.name ?? '', category: item.category ?? undefined, colors: item.colors, seasons: item.seasons,
      occasions: item.occasions, brand: item.brand ?? '', size: item.size ?? '',
      purchasePrice: item.purchasePrice ?? undefined, notes: item.notes ?? '',
    });
    setEditing(true);
  };

  const save = async () => {
    try {
      await update.mutateAsync({ id: item.id, fields: draft });
      setEditing(false);
      toast('ذخیره شد');
    } catch (e) {
      toast(errorMessage(e), 'error');
    }
  };

  const toggleFavorite = () =>
    update.mutate({ id: item.id, fields: { isFavorite: !item.isFavorite } }, { onError: (e) => toast(errorMessage(e), 'error') });

  const reprocess = async () => {
    try {
      await closetService.reprocess(item.id);
      invalidate();
      toast('دوباره توی صف پردازش قرار گرفت');
    } catch (e) {
      toast(errorMessage(e), 'error');
    }
  };

  const doDelete = async () => {
    try {
      await remove.mutateAsync(item.id);
      toast('از کمد حذف شد');
      navigate('/closet', { replace: true });
    } catch (e) {
      toast(errorMessage(e), 'error');
    }
  };

  const rows: [string, string | null][] = [
    ['دسته‌بندی', categoryLabel(item.category)],
    ['برند', item.brand],
    ['سایز', item.size],
    ['فصل', item.seasons.length ? item.seasons.map(seasonLabel).join('، ') : null],
    ['مناسبت', item.occasions.length ? item.occasions.join('، ') : null],
    ['قیمت خرید', item.purchasePrice ? toman(item.purchasePrice) : null],
    ['هزینه به ازای هر بار پوشیدن', item.costPerWear ? toman(item.costPerWear) : null],
    ['آخرین بار پوشیده‌شده', item.lastWornAt ? formatJalali(item.lastWornAt.slice(0, 10)) : null],
  ];

  return (
    <>
      <PageHeader
        title={itemTitle(item)}
        right={<button onClick={() => navigate(-1)} className="rounded-full p-2 active:bg-accent-soft" aria-label="بازگشت"><ArrowRight size={22} /></button>}
        left={
          <>
            <button onClick={toggleFavorite} className="rounded-full p-2.5 active:bg-accent-soft" aria-label="موردعلاقه"><Heart size={21} className={item.isFavorite ? 'fill-danger text-danger' : ''} /></button>
            <button onClick={startEdit} className="rounded-full p-2.5 active:bg-accent-soft" aria-label="ویرایش"><Pencil size={20} /></button>
          </>
        }
      />

      <main className="space-y-5 px-4 py-4">
        <div className="cutout-bg relative aspect-square overflow-hidden rounded-3xl shadow-sm">
          {item.imageUrl ? (
            <img src={assetUrl(item.imageUrl)} alt={itemTitle(item)} className="h-full w-full object-contain p-4" />
          ) : (
            <div className="shimmer h-full w-full" />
          )}
          {isProcessing(item) && (
            <span className="absolute inset-x-4 bottom-4 rounded-full bg-black/60 px-3 py-2 text-center text-xs text-white">
              در حال حذف پس‌زمینه و استودیویی کردن عکس… چند ثانیه صبر کن
            </span>
          )}
        </div>

        {item.imageStatus === 'FAILED' && (
          <div className="flex items-center justify-between gap-3 rounded-2xl bg-amber-50 p-4 text-sm text-amber-800">
            <span>حذف پس‌زمینه انجام نشد و عکس اصلی نمایش داده می‌شه.</span>
            {item.source === 'UPLOAD' && <Button variant="secondary" className="h-10 shrink-0 px-3 text-xs" onClick={() => void reprocess()}><RefreshCw size={14} /> تلاش مجدد</Button>}
          </div>
        )}

        <div className="grid grid-cols-3 gap-3 text-center">
          <div className="rounded-2xl bg-surface p-3"><p className="text-lg font-bold">{fa(item.wearCount)}</p><p className="text-[11px] text-muted">بار پوشیده</p></div>
          <div className="rounded-2xl bg-surface p-3">
            <div className="mx-auto flex h-7 items-center justify-center gap-1">
              {item.colors.length ? item.colors.map((c) => <span key={c} title={colorLabel(c)} className="h-5 w-5 rounded-full border border-line" style={{ background: colorHex(c) }} />) : <span className="text-muted">—</span>}
            </div>
            <p className="text-[11px] text-muted">رنگ</p>
          </div>
          <div className="rounded-2xl bg-surface p-3"><p className="text-lg font-bold">{item.source === 'DIVINE_ORDER' ? 'دیواین' : 'شخصی'}</p><p className="text-[11px] text-muted">منبع</p></div>
        </div>

        <dl className="divide-y divide-line rounded-2xl bg-surface px-4">
          {rows.filter(([, v]) => v).map(([k, v]) => (
            <div key={k} className="flex justify-between gap-4 py-3 text-sm"><dt className="text-muted">{k}</dt><dd className="text-left font-bold">{v}</dd></div>
          ))}
        </dl>
        {item.notes && <p className="rounded-2xl bg-surface p-4 text-sm leading-7">{item.notes}</p>}

        <Button variant="danger" className="w-full" onClick={() => setConfirmDelete(true)}><Trash2 size={18} /> حذف از کمد</Button>
      </main>

      <Sheet open={editing} onClose={() => setEditing(false)} title="ویرایش لباس" footer={<Button className="w-full" loading={update.isPending} onClick={() => void save()}>ذخیره</Button>}>
        <ItemForm value={draft} onChange={setDraft} />
      </Sheet>

      <Sheet open={confirmDelete} onClose={() => setConfirmDelete(false)} title="حذف لباس">
        <p className="py-2 text-sm leading-7">این لباس و عکسش برای همیشه حذف می‌شه و از ست‌هات هم برداشته می‌شه. مطمئنی؟</p>
        <div className="flex gap-3 pb-2 pt-3">
          <Button variant="secondary" className="flex-1" onClick={() => setConfirmDelete(false)}>انصراف</Button>
          <Button variant="danger" className="flex-1" loading={remove.isPending} onClick={() => void doDelete()}>حذف</Button>
        </div>
      </Sheet>
    </>
  );
}
