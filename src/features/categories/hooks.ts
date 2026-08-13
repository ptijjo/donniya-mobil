import { useQuery } from '@tanstack/react-query';

import { listCategories } from '@/features/categories/api';

export function useCategories() {
  return useQuery({
    queryKey: ['categories'],
    queryFn: listCategories,
  });
}
