import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  getHeritageFigure,
  listHeritageFigures,
  listSavedHeritageFigures,
  saveHeritageFigure,
  unsaveHeritageFigure,
  type HeritageFigure,
  type HeritagePage,
  type ListHeritageParams,
} from '@/features/heritage/api';

export function useHeritageFigures(params: ListHeritageParams = {}) {
  return useQuery({
    queryKey: [
      'heritage',
      params.era ?? null,
      params.role ?? null,
      params.q ?? null,
      params.page ?? 1,
      params.limit ?? 10,
    ],
    queryFn: () => listHeritageFigures(params),
  });
}

export function useSavedHeritageFigures(
  params: { page?: number; limit?: number } = {},
  options?: { enabled?: boolean },
) {
  return useQuery({
    queryKey: ['heritage', 'saved', params.page ?? 1, params.limit ?? 50],
    queryFn: () => listSavedHeritageFigures(params),
    enabled: options?.enabled ?? true,
  });
}

export function useHeritageFigure(id: string) {
  return useQuery({
    queryKey: ['heritage', id],
    queryFn: () => getHeritageFigure(id),
    enabled: Boolean(id),
  });
}

export function useToggleHeritageSave() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, saved }: { id: string; saved: boolean }) => {
      if (saved) {
        await unsaveHeritageFigure(id);
      } else {
        await saveHeritageFigure(id);
      }
    },
    onSuccess: (_data, variables) => {
      client.setQueriesData<HeritagePage>({ queryKey: ['heritage'] }, (prev) => {
        if (!prev || !('items' in prev)) return prev;
        return {
          ...prev,
          items: prev.items.map((item) =>
            item.id === variables.id
              ? { ...item, savedByMe: !variables.saved }
              : item,
          ),
        };
      });
      client.setQueryData<HeritageFigure>(['heritage', variables.id], (prev) =>
        prev ? { ...prev, savedByMe: !variables.saved } : prev,
      );
      void client.invalidateQueries({ queryKey: ['heritage', 'saved'] });
    },
  });
}
