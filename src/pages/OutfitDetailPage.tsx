import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowRight, CalendarPlus, Heart, Pencil, Trash2 } from 'lucide-react';
import { Button, EmptyState, PageHeader, Sheet, Spinner } from '../components/ui';
import { useToast } from '../components/Toast';
import { errorMessage } from '../lib/api';
import { fa } from '../lib/format';
import { ItemCard } from '../features/closet/ItemCard';
import { OutfitCollage } from '../features/outfits/OutfitCollage';
import { ScheduleSheet } from '../features/outfits/ScheduleSheet';
import { useDeleteOutfit, useOutfit, useSaveOutfit } from '../features/outfits/hooks';

export default function OutfitDetailPage() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { data: outfit, isLoading, isError } = useOutfit(id);
  const save = useSaveOutfit(id);
  const del = useDeleteOutfit();
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [confirm, setConfirm] = useState(false);

  if (isLoading) return <div className="flex justify-center py-32"><Spinner className="h-8 w-8" /></div>;
  if (isError || !outfit) return <EmptyState icon={<Trash2 />} title="این ست پیدا نشد" action={<Button variant="secondary" onClick={() => navigate('/outfits')}>بازگشت</Button>} />;

  const toggleFavorite = () =>
    save.mutate({ isFavorite: !outfit.isFavorite }, { onError: (e) => toast(errorMessage(e), 'error') });

  const doDelete = async () => {
    try {
      await del.mutateAsync(outfit.id);
      toast('ست حذف شد');
      navigate('/outfits', { replace: true });
    } catch (e) {
      toast(errorMessage(e), 'error');
    }
  };

  return (
    <>
      <PageHeader
        title={outfit.name}
        subtitle={outfit.occasion ?? undefined}
        right={<button onClick={() => navigate(-1)} className="rounded-full p-2 active:bg-accent-soft" aria-label="بازگشت"><ArrowRight size={22} /></button>}
        left={
          <>
            <button onClick={toggleFavorite} className="rounded-full p-2.5 active:bg-accent-soft" aria-label="موردعلاقه"><Heart size={21} className={outfit.isFavorite ? 'fill-danger text-danger' : ''} /></button>
            <button onClick={() => navigate(`/outfits/${outfit.id}/edit`)} className="rounded-full p-2.5 active:bg-accent-soft" aria-label="ویرایش"><Pencil size={20} /></button>
          </>
        }
      />
      <main className="space-y-5 px-4 py-4">
        <OutfitCollage items={outfit.items} className="aspect-square rounded-3xl shadow-sm" />
        <Button className="w-full" onClick={() => setScheduleOpen(true)}><CalendarPlus size={20} /> کی می‌پوشمش؟</Button>
        <section>
          <h2 className="mb-3 text-sm font-bold">لباس‌های این ست ({fa(outfit.items.length)})</h2>
          <div className="grid grid-cols-3 gap-2.5">{outfit.items.map((i) => <ItemCard key={i.id} item={i} onClick={() => navigate(`/closet/${i.id}`)} />)}</div>
        </section>
        <Button variant="danger" className="w-full" onClick={() => setConfirm(true)}><Trash2 size={18} /> حذف ست</Button>
      </main>
      <ScheduleSheet open={scheduleOpen} onClose={() => setScheduleOpen(false)} outfitId={outfit.id} />
      <Sheet open={confirm} onClose={() => setConfirm(false)} title="حذف ست">
        <p className="py-2 text-sm leading-7">این ست و برنامه‌های آیندهٔ تقویمش حذف می‌شن؛ خود لباس‌ها توی کمد می‌مونن.</p>
        <div className="flex gap-3 pb-2 pt-3"><Button variant="secondary" className="flex-1" onClick={() => setConfirm(false)}>انصراف</Button><Button variant="danger" className="flex-1" loading={del.isPending} onClick={() => void doDelete()}>حذف</Button></div>
      </Sheet>
    </>
  );
}
