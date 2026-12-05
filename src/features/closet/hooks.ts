import { keepPreviousData, useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { closetService, type ItemFields, type ItemQuery } from '../../services/closet.service';
import { isProcessing, type ClosetItem } from '../../lib/closet';

export const qk = {
  items: ['closet', 'items'] as const,
  item: (id: string) => ['closet', 'item', id] as const,
  importable: ['closet', 'importable'] as const,
  stats: ['closet', 'stats'] as const,
  outfits: ['closet', 'outfits'] as const,
  outfit: (id: string) => ['closet', 'outfit', id] as const,
  calendar: ['closet', 'calendar'] as const,
};

const POLL_MS = 3000;

/** لیست بی‌نهایت لباس‌ها؛ تا وقتی عکسی در حال پردازش است هر ۳ ثانیه تازه می‌شود. */
export function useItems(query: Omit<ItemQuery, 'page'> = {}) {
  return useInfiniteQuery({
    queryKey: [...qk.items, query],
    queryFn: ({ pageParam }) => closetService.listItems({ ...query, page: pageParam, limit: 30 }),
    initialPageParam: 1,
    getNextPageParam: (last) => (last.meta.page < last.meta.lastPage ? last.meta.page + 1 : undefined),
    refetchInterval: (q) => {
      const pages = q.state.data?.pages ?? [];
      return pages.some((p) => p.data.some(isProcessing)) ? POLL_MS : false;
    },
    placeholderData: keepPreviousData,
  });
}

export function useItem(id: string) {
  return useQuery({
    queryKey: qk.item(id),
    queryFn: () => closetService.getItem(id),
    refetchInterval: (q) => (q.state.data && isProcessing(q.state.data) ? POLL_MS : false),
  });
}

export function useImportable() {
  return useQuery({ queryKey: qk.importable, queryFn: closetService.importable, staleTime: 60_000 });
}

export function useClosetStats() {
  return useQuery({ queryKey: qk.stats, queryFn: closetService.stats });
}

export function useInvalidateCloset() {
  const qc = useQueryClient();
  return () => qc.invalidateQueries({ queryKey: ['closet'] });
}

export function useUpdateItem() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, fields }: { id: string; fields: ItemFields }) => closetService.updateItem(id, fields),
    onSuccess: (item: ClosetItem) => {
      qc.setQueryData(qk.item(item.id), item);
      void qc.invalidateQueries({ queryKey: qk.items });
      void qc.invalidateQueries({ queryKey: qk.stats });
    },
  });
}

export function useDeleteItem() {
  const invalidate = useInvalidateCloset();
  return useMutation({ mutationFn: (id: string) => closetService.deleteItem(id), onSuccess: invalidate });
}
