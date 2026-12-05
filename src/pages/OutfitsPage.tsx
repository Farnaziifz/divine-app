import { useNavigate } from 'react-router-dom';
import { Heart, Layers, Plus } from 'lucide-react';
import { Button, EmptyState, PageHeader, Spinner } from '../components/ui';
import { fa } from '../lib/format';
import { OutfitCollage } from '../features/outfits/OutfitCollage';
import { useOutfits } from '../features/outfits/hooks';

export default function OutfitsPage() {
  const navigate = useNavigate();
  const { data, isLoading, isError, refetch } = useOutfits();
  const outfits = data?.data ?? [];

  return (
    <>
      <PageHeader
        title="ست‌ها"
        subtitle={data ? `${fa(data.meta.total)} ست` : undefined}
        left={<button onClick={() => navigate('/outfits/new')} className="rounded-full p-2.5 text-accent active:bg-accent-soft" aria-label="ست جدید"><Plus size={22} /></button>}
      />
      <main className="px-4 py-4">
        {isLoading ? (
          <div className="flex justify-center py-24"><Spinner className="h-8 w-8" /></div>
        ) : isError ? (
          <EmptyState icon={<Layers />} title="ست‌ها بارگذاری نشد" action={<Button variant="secondary" onClick={() => void refetch()}>تلاش مجدد</Button>} />
        ) : outfits.length === 0 ? (
          <EmptyState icon={<Layers size={28} />} title="هنوز ستی نساختی" hint="چند لباس از کمدت رو کنار هم بذار و به‌عنوان یه ست ذخیره کن؛ بعد برای هر روز برنامه‌ریزی کن." action={<Button onClick={() => navigate('/outfits/new')}><Plus size={18} /> ساخت اولین ست</Button>} />
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {outfits.map((o) => (
              <button key={o.id} onClick={() => navigate(`/outfits/${o.id}`)} className="overflow-hidden rounded-2xl bg-surface text-right shadow-sm active:scale-[0.98]">
                <div className="relative"><OutfitCollage items={o.items} className="aspect-square" />{o.isFavorite && <Heart size={16} className="absolute right-2 top-2 fill-danger text-danger" />}</div>
                <div className="px-3 py-2.5"><p className="truncate text-[13px] font-bold">{o.name}</p><p className="text-[11px] text-muted">{fa(o.items.length)} لباس{o.occasion ? ` · ${o.occasion}` : ''}</p></div>
              </button>
            ))}
          </div>
        )}
      </main>
    </>
  );
}
