import { Heart, AlertTriangle } from 'lucide-react';
import { assetUrl } from '../../lib/api';
import { isProcessing, itemTitle, type ClosetItem } from '../../lib/closet';
import { fa } from '../../lib/format';

/** تصویر لباس روی زمینهٔ نرم؛ در حال پردازش، shimmer + برچسب «در حال استودیویی شدن». */
export function ItemImage({ item, className = '' }: { item: ClosetItem; className?: string }) {
  const src = assetUrl(item.thumbUrl ?? item.imageUrl);
  return (
    <div className={`cutout-bg relative overflow-hidden ${className}`}>
      {src ? (
        <img src={src} alt={itemTitle(item)} loading="lazy" decoding="async" className="h-full w-full object-contain p-2" />
      ) : (
        <div className="shimmer h-full w-full" />
      )}
      {isProcessing(item) && (
        <span className="absolute inset-x-2 bottom-2 rounded-full bg-black/55 px-2 py-1 text-center text-[10px] text-white">
          در حال استودیویی شدن…
        </span>
      )}
      {item.imageStatus === 'FAILED' && (
        <span className="absolute left-2 top-2 rounded-full bg-amber-100 p-1 text-amber-700" title="حذف پس‌زمینه انجام نشد">
          <AlertTriangle size={12} />
        </span>
      )}
    </div>
  );
}

export function ItemCard({ item, onClick, selected }: { item: ClosetItem; onClick: () => void; selected?: boolean }) {
  return (
    <button
      onClick={onClick}
      className={`group relative overflow-hidden rounded-2xl bg-surface text-right shadow-sm ring-2 transition active:scale-[0.98] ${
        selected ? 'ring-accent' : 'ring-transparent'
      }`}
    >
      <ItemImage item={item} className="aspect-square" />
      {item.isFavorite && (
        <Heart size={16} className="absolute right-2 top-2 fill-danger text-danger" aria-label="مورد علاقه" />
      )}
      <div className="px-3 pb-2.5 pt-1.5">
        <p className="truncate text-[13px] font-bold">{itemTitle(item)}</p>
        <p className="text-[11px] text-muted">
          {item.wearCount > 0 ? `${fa(item.wearCount)} بار پوشیده` : 'هنوز نپوشیدی'}
        </p>
      </div>
    </button>
  );
}
