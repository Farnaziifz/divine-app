import { useEffect, useMemo, useRef, useState } from 'react';
import { Camera, CheckCircle2, ImagePlus, XCircle } from 'lucide-react';
import { useToast } from '../../components/Toast';
import { Button, Sheet, Spinner } from '../../components/ui';
import { errorMessage } from '../../lib/api';
import { compressImage } from '../../lib/compressImage';
import { fa } from '../../lib/format';
import { closetService, type ItemFields } from '../../services/closet.service';
import { useInvalidateCloset } from './hooks';
import { ItemForm } from './ItemForm';

const BULK_CONCURRENCY = 2;

type Status = 'queued' | 'uploading' | 'done' | 'error';
interface Row { file: File; status: Status; error?: string }

/**
 * یک عکس → فرم جزئیات؛ چند عکس → افزودن سریع (بدون جزئیات، همه با هم)،
 * مشخصاتشان را بعداً می‌شود ویرایش کرد.
 */
export function AddItemSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const toast = useToast();
  const invalidate = useInvalidateCloset();
  const pickRef = useRef<HTMLInputElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);

  const [rows, setRows] = useState<Row[]>([]);
  const [fields, setFields] = useState<ItemFields>({});
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);

  const single = rows.length === 1;
  const previewUrl = useMemo(() => (single ? URL.createObjectURL(rows[0].file) : null), [single, rows]);
  useEffect(() => () => { if (previewUrl) URL.revokeObjectURL(previewUrl); }, [previewUrl]);

  const reset = () => { setRows([]); setFields({}); setBusy(false); setProgress(0); };
  const close = () => { if (!busy) { reset(); onClose(); } };

  const onPick = (list: FileList | null) => {
    if (!list?.length) return;
    const files = Array.from(list).filter((f) => f.type.startsWith('image/')).slice(0, 30);
    if (!files.length) return toast('فقط عکس انتخاب کن', 'error');
    setRows(files.map((file) => ({ file, status: 'queued' })));
  };

  const patchRow = (i: number, patch: Partial<Row>) =>
    setRows((prev) => prev.map((r, idx) => (idx === i ? { ...r, ...patch } : r)));

  const submitSingle = async () => {
    setBusy(true);
    try {
      const file = await compressImage(rows[0].file);
      await closetService.createItem(file, fields, setProgress);
      invalidate();
      toast('اضافه شد؛ داریم عکسش رو استودیویی می‌کنیم ✨');
      reset();
      onClose();
    } catch (e) {
      toast(errorMessage(e), 'error');
      setBusy(false);
    }
  };

  const submitBulk = async () => {
    setBusy(true);
    let next = 0;
    const worker = async () => {
      while (next < rows.length) {
        const i = next++;
        patchRow(i, { status: 'uploading' });
        try {
          await closetService.createItem(await compressImage(rows[i].file));
          patchRow(i, { status: 'done' });
        } catch (e) {
          patchRow(i, { status: 'error', error: errorMessage(e) });
        }
      }
    };
    await Promise.all(Array.from({ length: BULK_CONCURRENCY }, worker));
    invalidate();
    setBusy(false);
  };

  const done = rows.filter((r) => r.status === 'done').length;
  const failed = rows.filter((r) => r.status === 'error').length;
  const finished = rows.length > 0 && done + failed === rows.length;

  return (
    <Sheet
      open={open}
      onClose={close}
      title={rows.length ? (single ? 'جزئیات لباس' : `افزودن سریع ${fa(rows.length)} عکس`) : 'افزودن به کمد'}
      footer={
        rows.length > 0 &&
        (finished ? (
          <Button className="w-full" onClick={() => { reset(); onClose(); }}>
            {failed ? `${fa(done)} مورد اضافه شد، ${fa(failed)} ناموفق` : 'تمام! برو به کمد'}
          </Button>
        ) : (
          <Button className="w-full" loading={busy} onClick={() => void (single ? submitSingle() : submitBulk())}>
            {single ? (busy ? `در حال ارسال ${fa(Math.round(progress * 100))}٪` : 'افزودن به کمد') : `افزودن ${fa(rows.length)} لباس`}
          </Button>
        ))
      }
    >
      <input ref={pickRef} type="file" accept="image/*" multiple hidden onChange={(e) => { onPick(e.target.files); e.target.value = ''; }} />
      <input ref={cameraRef} type="file" accept="image/*" capture="environment" hidden onChange={(e) => { onPick(e.target.files); e.target.value = ''; }} />

      {rows.length === 0 && (
        <div className="space-y-3 py-2">
          <p className="text-sm leading-7 text-muted">
            از لباس روی یه سطح ساده (تخت یا آویز) عکس بگیر؛ ما پس‌زمینه رو حذف می‌کنیم و یه عکس استودیویی می‌سازیم.
          </p>
          <Button className="w-full" onClick={() => cameraRef.current?.click()}><Camera size={20} /> عکس گرفتن</Button>
          <Button variant="secondary" className="w-full" onClick={() => pickRef.current?.click()}>
            <ImagePlus size={20} /> انتخاب از گالری (چندتا یک‌جا)
          </Button>
        </div>
      )}

      {single && previewUrl && (
        <div className="space-y-5">
          <img src={previewUrl} alt="" className="mx-auto max-h-56 rounded-2xl object-contain" />
          <ItemForm value={fields} onChange={setFields} />
        </div>
      )}

      {rows.length > 1 && (
        <ul className="space-y-2">
          {rows.map((r, i) => (
            <li key={i} className="flex items-center justify-between rounded-xl bg-bg px-3 py-2 text-sm">
              <span className="truncate">{r.file.name}</span>
              {r.status === 'uploading' && <Spinner className="h-4 w-4" />}
              {r.status === 'done' && <CheckCircle2 size={18} className="text-green-600" />}
              {r.status === 'error' && (
                <span className="flex items-center gap-1 text-xs text-danger"><XCircle size={16} />{r.error}</span>
              )}
            </li>
          ))}
        </ul>
      )}
    </Sheet>
  );
}
