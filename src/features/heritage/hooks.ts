import { useQuery } from '@tanstack/react-query';

import {
  getHeritageFigure,
  listHeritageFigures,
  type ListHeritageParams,
} from '@/features/heritage/api';

export function useHeritageFigures(params: ListHeritageParams = {}) {
  return useQuery({
    queryKey: [
      'heritage',
      params.era ?? null,
      params.role ?? null,
      params.page ?? 1,
      params.limit ?? 10,
    ],
    queryFn: () => listHeritageFigures(params),
  });
}

export function useHeritageFigure(id: string) {
  return useQuery({
    queryKey: ['heritage', id],
    queryFn: () => getHeritageFigure(id),
    enabled: Boolean(id),
  });
}
