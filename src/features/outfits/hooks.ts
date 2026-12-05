import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { closetService, type CalendarEntry, type OutfitInput } from '../../services/closet.service';
import { qk } from '../closet/hooks';

export const useOutfits = (params: { favorite?: boolean } = {}) =>
  useQuery({
    queryKey: [...qk.outfits, params],
    queryFn: () => closetService.listOutfits({ ...params, limit: 50 }),
  });

export const useOutfit = (id: string, enabled = true) =>
  useQuery({ queryKey: qk.outfit(id), queryFn: () => closetService.getOutfit(id), enabled });

export type SaveOutfitInput = Partial<OutfitInput> & { isFavorite?: boolean };

/** بدون id: ساخت (ورودی کامل لازم است)؛ با id: ویرایش جزئی. */
export function useSaveOutfit(id?: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: SaveOutfitInput) =>
      id ? closetService.updateOutfit(id, data) : closetService.createOutfit(data as OutfitInput),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: qk.outfits });
      void qc.invalidateQueries({ queryKey: qk.calendar });
      void qc.invalidateQueries({ queryKey: qk.stats });
    },
  });
}

export function useDeleteOutfit() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => closetService.deleteOutfit(id),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: qk.outfits });
      void qc.invalidateQueries({ queryKey: qk.calendar });
    },
  });
}

export const useCalendar = (from: string, to: string) =>
  useQuery({ queryKey: [...qk.calendar, from, to], queryFn: () => closetService.calendar(from, to) });

/** تغییر تقویم روی شمارندهٔ پوشیدن لباس‌ها اثر می‌گذارد؛ پس لیست لباس و آمار هم تازه می‌شوند. */
export function useCalendarMutations() {
  const qc = useQueryClient();
  const refresh = () => {
    void qc.invalidateQueries({ queryKey: ['closet'] });
  };
  return {
    create: useMutation({ mutationFn: closetService.createEntry, onSuccess: refresh }),
    update: useMutation({
      mutationFn: ({ id, ...data }: { id: string; status?: CalendarEntry['status']; note?: string }) =>
        closetService.updateEntry(id, data),
      onSuccess: refresh,
    }),
    remove: useMutation({ mutationFn: closetService.deleteEntry, onSuccess: refresh }),
  };
}
