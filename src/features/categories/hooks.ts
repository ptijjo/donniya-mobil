import { useQuery } from '@tanstack/react-query';

import { listCategories, type ListCategoriesParams } from '@/features/categories/api';

export function useCategories(params: ListCategoriesParams = {}) {
  return useQuery({
    queryKey: ['categories', params],
    queryFn: () => listCategories(params),
  });
}
