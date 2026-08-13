import { useQuery } from '@tanstack/react-query';

import {
  getLibraryBook,
  listLibraryBooks,
  type ListLibraryParams,
} from '@/features/library/api';

export function useLibraryBooks(params: ListLibraryParams = {}) {
  return useQuery({
    queryKey: ['library', params.theme ?? null, params.page ?? 1, params.limit ?? 10],
    queryFn: () => listLibraryBooks(params),
  });
}

export function useLibraryBook(id: string) {
  return useQuery({
    queryKey: ['library', id],
    queryFn: () => getLibraryBook(id),
    enabled: Boolean(id),
  });
}
