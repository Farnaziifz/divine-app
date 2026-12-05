export type ClosetCategory =
  | 'TOP' | 'BOTTOM' | 'DRESS' | 'MANTO' | 'OUTERWEAR' | 'SHOES'
  | 'BAG' | 'SCARF' | 'JEWELRY' | 'ACCESSORY' | 'OTHER';
export type ClosetSeason = 'SPRING' | 'SUMMER' | 'AUTUMN' | 'WINTER';
export type ClosetImageStatus = 'PENDING' | 'PROCESSING' | 'READY' | 'FAILED';

export const CATEGORIES: { value: ClosetCategory; label: string }[] = [
  { value: 'TOP', label: 'بالاتنه' },
  { value: 'BOTTOM', label: 'شلوار و دامن' },
  { value: 'DRESS', label: 'پیراهن' },
  { value: 'MANTO', label: 'مانتو' },
  { value: 'OUTERWEAR', label: 'کت و پالتو' },
  { value: 'SHOES', label: 'کفش' },
  { value: 'BAG', label: 'کیف' },
  { value: 'SCARF', label: 'شال و روسری' },
  { value: 'JEWELRY', label: 'زیورآلات' },
  { value: 'ACCESSORY', label: 'اکسسوری' },
  { value: 'OTHER', label: 'سایر' },
];
export const categoryLabel = (c: ClosetCategory | null | undefined) =>
  CATEGORIES.find((x) => x.value === c)?.label ?? 'دسته‌بندی‌نشده';

export const SEASONS: { value: ClosetSeason; label: string }[] = [
  { value: 'SPRING', label: 'بهار' },
  { value: 'SUMMER', label: 'تابستان' },
  { value: 'AUTUMN', label: 'پاییز' },
  { value: 'WINTER', label: 'زمستان' },
];
export const seasonLabel = (s: ClosetSeason) => SEASONS.find((x) => x.value === s)?.label ?? s;

export const COLORS: { value: string; label: string; hex: string }[] = [
  { value: 'black', label: 'مشکی', hex: '#1a1a1a' },
  { value: 'white', label: 'سفید', hex: '#f5f5f5' },
  { value: 'gray', label: 'طوسی', hex: '#9ca3af' },
  { value: 'beige', label: 'بژ', hex: '#d9c7a7' },
  { value: 'brown', label: 'قهوه‌ای', hex: '#7b5136' },
  { value: 'red', label: 'قرمز', hex: '#c0262d' },
  { value: 'pink', label: 'صورتی', hex: '#f0a6c0' },
  { value: 'orange', label: 'نارنجی', hex: '#ea7a2c' },
  { value: 'yellow', label: 'زرد', hex: '#f2cc3d' },
  { value: 'green', label: 'سبز', hex: '#3f9a5b' },
  { value: 'olive', label: 'زیتونی', hex: '#7d8040' },
  { value: 'blue', label: 'آبی', hex: '#3b7ddd' },
  { value: 'navy', label: 'سرمه‌ای', hex: '#1f2f5c' },
  { value: 'purple', label: 'بنفش', hex: '#7b4fb3' },
  { value: 'gold', label: 'طلایی', hex: '#c9a227' },
  { value: 'silver', label: 'نقره‌ای', hex: '#b8bcc4' },
  { value: 'multicolor', label: 'چندرنگ', hex: 'conic-gradient(#ea7a2c,#3b7ddd,#3f9a5b,#ea7a2c)' },
];
export const colorHex = (v: string) => COLORS.find((c) => c.value === v)?.hex ?? '#ccc';
export const colorLabel = (v: string) => COLORS.find((c) => c.value === v)?.label ?? v;

export const OCCASION_SUGGESTIONS = ['روزمره', 'اداری', 'مهمانی', 'مجلسی', 'سفر', 'ورزشی', 'عید'];

export interface ClosetItem {
  id: string;
  name: string | null;
  category: ClosetCategory | null;
  colors: string[];
  seasons: ClosetSeason[];
  occasions: string[];
  brand: string | null;
  size: string | null;
  purchasePrice: number | null;
  purchasedAt: string | null;
  notes: string | null;
  source: 'UPLOAD' | 'DIVINE_ORDER';
  productId: string | null;
  imageUrl: string | null;
  thumbUrl: string | null;
  imageStatus: ClosetImageStatus;
  isFavorite: boolean;
  wearCount: number;
  lastWornAt: string | null;
  costPerWear: number | null;
  createdAt: string;
}

export const itemTitle = (i: Pick<ClosetItem, 'name' | 'category'>) => i.name || categoryLabel(i.category);
export const isProcessing = (i: Pick<ClosetItem, 'imageStatus'>) =>
  i.imageStatus === 'PENDING' || i.imageStatus === 'PROCESSING';
