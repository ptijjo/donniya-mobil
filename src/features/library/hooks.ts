import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  getLibraryBook,
  listLibraryBooks,
  listSavedLibraryBooks,
  saveLibraryBook,
  unsaveLibraryBook,
  type LibraryBook,
  type LibraryPage,
  type ListLibraryParams,
} from '@/features/library/api';

export function useLibraryBooks(params: ListLibraryParams = {}) {
  return useQuery({
    queryKey: [
      'library',
      params.theme ?? null,
      params.q ?? null,
      params.page ?? 1,
      params.limit ?? 10,
    ],
    queryFn: () => listLibraryBooks(params),
  });
}

export function useSavedLibraryBooks(
  params: { page?: number; limit?: number } = {},
  options?: { enabled?: boolean },
) {
  return useQuery({
    queryKey: ['library', 'saved', params.page ?? 1, params.limit ?? 50],
    queryFn: () => listSavedLibraryBooks(params),
    enabled: options?.enabled ?? true,
  });
}

export function useLibraryBook(id: string) {
  return useQuery({
    queryKey: ['library', id],
    queryFn: () => getLibraryBook(id),
    enabled: Boolean(id),
  });
}

export function useToggleLibrarySave() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, saved }: { id: string; saved: boolean }) => {
      if (saved) {
        await unsaveLibraryBook(id);
      } else {
        await saveLibraryBook(id);
      }
    },
    onSuccess: (_data, variables) => {
      client.setQueriesData<LibraryPage>({ queryKey: ['library'] }, (prev) => {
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
      client.setQueryData<LibraryBook>(['library', variables.id], (prev) =>
        prev ? { ...prev, savedByMe: !variables.saved } : prev,
      );
      void client.invalidateQueries({ queryKey: ['library', 'saved'] });
    },
  });
}
