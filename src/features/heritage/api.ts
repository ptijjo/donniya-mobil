import { z } from 'zod';

import { api } from '@/api/client';

export const heritageEraSchema = z.enum([
  'ANTIQUITY',
  'MEDIEVAL',
  'EARLY_MODERN',
  'COLONIAL',
  'MODERN',
  'CONTEMPORARY',
]);

export const heritageRoleSchema = z.enum([
  'HERO',
  'RESISTANT',
  'SCHOLAR',
  'ARTIST',
  'PIONEER',
]);

export const heritageFigureSchema = z.object({
  id: z.string(),
  name: z.string(),
  body: z.string(),
  era: heritageEraSchema,
  role: heritageRoleSchema,
  imageUrl: z.string().optional(),
  savedByMe: z.boolean(),
});

export const heritagePageSchema = z.object({
  items: z.array(heritageFigureSchema),
  page: z.number(),
  limit: z.number(),
  total: z.number(),
  totalPages: z.number(),
});

const messageSchema = z.object({ message: z.string() });

export type HeritageFigure = z.infer<typeof heritageFigureSchema>;
export type HeritagePage = z.infer<typeof heritagePageSchema>;
export type HeritageEra = z.infer<typeof heritageEraSchema>;
export type HeritageRole = z.infer<typeof heritageRoleSchema>;

export const ERA_LABELS: Record<HeritageEra, string> = {
  ANTIQUITY: 'Antiquité',
  MEDIEVAL: 'Moyen Âge',
  EARLY_MODERN: 'Temps modernes',
  COLONIAL: 'Coloniale',
  MODERN: 'Moderne',
  CONTEMPORARY: 'Contemporaine',
};

export const ROLE_LABELS: Record<HeritageRole, string> = {
  HERO: 'Héros',
  RESISTANT: 'Résistant·e',
  SCHOLAR: 'Savant·e',
  ARTIST: 'Artiste',
  PIONEER: 'Pionnier·ère',
};

export type ListHeritageParams = {
  era?: HeritageEra;
  role?: HeritageRole;
  q?: string;
  page?: number;
  limit?: number;
};

export async function listHeritageFigures(
  params: ListHeritageParams = {},
): Promise<HeritagePage> {
  const q = new URLSearchParams();
  if (params.era) q.set('era', params.era);
  if (params.role) q.set('role', params.role);
  if (params.q?.trim()) q.set('q', params.q.trim());
  q.set('page', String(params.page ?? 1));
  q.set('limit', String(params.limit ?? 10));
  return api.get(`/heritage?${q}`, heritagePageSchema);
}

export async function listSavedHeritageFigures(
  params: { page?: number; limit?: number } = {},
): Promise<HeritagePage> {
  const q = new URLSearchParams();
  q.set('page', String(params.page ?? 1));
  q.set('limit', String(params.limit ?? 50));
  return api.get(`/heritage/saved?${q}`, heritagePageSchema);
}

export async function getHeritageFigure(id: string): Promise<HeritageFigure> {
  return api.get(`/heritage/${id}`, heritageFigureSchema);
}

export async function saveHeritageFigure(id: string) {
  return api.post(`/heritage/${id}/save`, undefined, messageSchema);
}

export async function unsaveHeritageFigure(id: string) {
  return api.del(`/heritage/${id}/save`, messageSchema);
}
