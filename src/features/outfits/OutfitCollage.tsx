import { assetUrl } from '../../lib/api';
import type { ClosetItem } from '../../lib/closet';

/** کلاژ خودکار از لباس‌های ست (تا ۴ عکس)، روی زمینهٔ نرم. */
export function OutfitCollage({ items, className = '' }: { items: ClosetItem[]; className?: string }) {
  const shown = items.slice(0, 4);
  const cols = shown.length <= 1 ? 'grid-cols-1' : 'grid-cols-2';
  return (
    <div className={`cutout-bg grid ${cols} gap-1 overflow-hidden p-1 ${className}`}>
      {shown.map((i) => (
        <div key={i.id} className="flex items-center justify-center overflow-hidden">
          {i.thumbUrl || i.imageUrl ? (
            <img src={assetUrl(i.thumbUrl ?? i.imageUrl)} alt="" loading="lazy" className="max-h-full max-w-full object-contain" />
          ) : (
            <div className="shimmer h-full w-full" />
          )}
        </div>
      ))}
    </div>
  );
}
