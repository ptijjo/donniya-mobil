import { z } from 'zod';

import { api } from '@/api/client';

export const categorySchema = z.object({
  id: z.string(),
  slug: z.string(),
  name: z.string(),
  sortOrder: z.number(),
});

export type Category = z.infer<typeof categorySchema>;

export async function listCategories(): Promise<Category[]> {
  return api.get('/categories', z.array(categorySchema));
}
