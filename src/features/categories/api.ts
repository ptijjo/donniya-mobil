import { z } from 'zod';

import { api } from '@/api/client';

export const categorySchema = z.object({
  id: z.string(),
  slug: z.string(),
  name: z.string(),
  sortOrder: z.number(),
  parentId: z.string().optional(),
});

export type Category = z.infer<typeof categorySchema>;

export type ListCategoriesParams = {
  roots?: boolean;
  parentId?: string;
};

export async function listCategories(params: ListCategoriesParams = {}): Promise<Category[]> {
  const query = new URLSearchParams();
  if (params.roots) query.set('roots', '1');
  if (params.parentId) query.set('parentId', params.parentId);
  const suffix = query.toString() ? `?${query}` : '';
  return api.get(`/categories${suffix}`, z.array(categorySchema));
}

export function categoryRoots(list: Category[]): Category[] {
  return list.filter((item) => !item.parentId).sort((a, b) => a.sortOrder - b.sortOrder);
}

export function categoryChildren(list: Category[], parentId: string): Category[] {
  return list
    .filter((item) => item.parentId === parentId)
    .sort((a, b) => a.sortOrder - b.sortOrder);
}

export function isCategoryLeaf(item: Category): boolean {
  return Boolean(item.parentId);
}
