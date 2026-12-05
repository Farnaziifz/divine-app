import { api } from '../lib/api';
import type { ClosetCategory, ClosetImageStatus, ClosetItem, ClosetSeason } from '../lib/closet';

export interface Paginated<T> {
  data: T[];
  meta: { total: number; page: number; limit: number; lastPage: number };
}

export type ClosetSort = 'newest' | 'oldest' | 'mostWorn' | 'leastWorn' | 'priceHigh';

export interface ItemQuery {
  page?: number;
  limit?: number;
  category?: ClosetCategory;
  color?: string;
  season?: ClosetSeason;
  favorite?: boolean;
  unworn?: boolean;
  status?: ClosetImageStatus;
  search?: string;
  sort?: ClosetSort;
}

export interface ItemFields {
  name?: string;
  category?: ClosetCategory;
  colors?: string[];
  seasons?: ClosetSeason[];
  occasions?: string[];
  brand?: string;
  size?: string;
  purchasePrice?: number;
  purchasedAt?: string;
  notes?: string;
  isFavorite?: boolean;
}

export interface Outfit {
  id: string;
  name: string;
  occasion: string | null;
  seasons: ClosetSeason[];
  notes: string | null;
  isFavorite: boolean;
  items: ClosetItem[];
  createdAt: string;
}

export interface OutfitInput {
  name: string;
  occasion?: string;
  seasons?: ClosetSeason[];
  notes?: string;
  itemIds: string[];
}

export interface CalendarEntry {
  id: string;
  date: string;
  status: 'PLANNED' | 'WORN';
  note: string | null;
  outfit: Outfit;
}

export interface ClosetStats {
  totalItems: number;
  favorites: number;
  outfits: number;
  processing: number;
  totalValue: number;
  unwornCount: number;
  unwornAfterDays: number;
  byCategory: { category: ClosetCategory | null; count: number }[];
  topColors: { color: string; count: number }[];
  mostWorn: ClosetItem[];
  forgotten: ClosetItem[];
}

export interface ImportableItem {
  orderItemId: string;
  productId: string;
  title: string;
  image: string | null;
  purchasedAt: string;
  unitPrice: number;
}

function toFormData(file: File, fields: ItemFields): FormData {
  const fd = new FormData();
  fd.append('file', file);
  for (const [key, value] of Object.entries(fields)) {
    if (value === undefined || value === null || value === '') continue;
    if (Array.isArray(value)) value.forEach((v) => fd.append(key, v));
    else fd.append(key, String(value));
  }
  return fd;
}

export const closetService = {
  listItems: async (q: ItemQuery = {}): Promise<Paginated<ClosetItem>> =>
    (await api.get('/closet/items', { params: q })).data,

  getItem: async (id: string): Promise<ClosetItem> => (await api.get(`/closet/items/${id}`)).data,

  createItem: async (file: File, fields: ItemFields = {}, onProgress?: (p: number) => void): Promise<ClosetItem> =>
    (
      await api.post('/closet/items', toFormData(file, fields), {
        timeout: 60_000,
        onUploadProgress: (e) => e.total && onProgress?.(e.loaded / e.total),
      })
    ).data,

  updateItem: async (id: string, fields: ItemFields): Promise<ClosetItem> =>
    (await api.patch(`/closet/items/${id}`, fields)).data,

  deleteItem: async (id: string) => (await api.delete(`/closet/items/${id}`)).data,

  reprocess: async (id: string): Promise<ClosetItem> => (await api.post(`/closet/items/${id}/reprocess`)).data,

  importable: async (): Promise<ImportableItem[]> => (await api.get('/closet/from-orders')).data,

  importFromOrders: async (orderItemIds: string[]): Promise<{ data: ClosetItem[] }> =>
    (await api.post('/closet/from-orders', { orderItemIds })).data,

  stats: async (): Promise<ClosetStats> => (await api.get('/closet/stats')).data,

  listOutfits: async (q: { page?: number; limit?: number; favorite?: boolean; search?: string } = {}): Promise<Paginated<Outfit>> =>
    (await api.get('/closet/outfits', { params: q })).data,
  getOutfit: async (id: string): Promise<Outfit> => (await api.get(`/closet/outfits/${id}`)).data,
  createOutfit: async (data: OutfitInput): Promise<Outfit> => (await api.post('/closet/outfits', data)).data,
  updateOutfit: async (id: string, data: Partial<OutfitInput> & { isFavorite?: boolean }): Promise<Outfit> =>
    (await api.patch(`/closet/outfits/${id}`, data)).data,
  deleteOutfit: async (id: string) => (await api.delete(`/closet/outfits/${id}`)).data,

  calendar: async (from: string, to: string): Promise<{ data: CalendarEntry[] }> =>
    (await api.get('/closet/calendar', { params: { from, to } })).data,
  createEntry: async (data: { date: string; outfitId: string; status?: 'PLANNED' | 'WORN'; note?: string }): Promise<CalendarEntry> =>
    (await api.post('/closet/calendar', data)).data,
  updateEntry: async (id: string, data: { status?: 'PLANNED' | 'WORN'; note?: string }): Promise<CalendarEntry> =>
    (await api.patch(`/closet/calendar/${id}`, data)).data,
  deleteEntry: async (id: string) => (await api.delete(`/closet/calendar/${id}`)).data,
};
