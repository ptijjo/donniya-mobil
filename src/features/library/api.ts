import { z } from 'zod';

import { api } from '@/api/client';

export const libraryThemeSchema = z.enum([
  'HISTORY',
  'SPIRITUALITY',
  'POLITICS',
  'NOVEL',
  'PHILOSOPHY',
]);

export const libraryBookSchema = z.object({
  id: z.string(),
  authorName: z.string(),
  title: z.string(),
  summary: z.string(),
  coverUrl: z.string().optional(),
  theme: libraryThemeSchema,
});

export const libraryPageSchema = z.object({
  items: z.array(libraryBookSchema),
  page: z.number(),
  limit: z.number(),
  total: z.number(),
  totalPages: z.number(),
});

export type LibraryBook = z.infer<typeof libraryBookSchema>;
export type LibraryPage = z.infer<typeof libraryPageSchema>;
export type LibraryTheme = z.infer<typeof libraryThemeSchema>;

export const THEME_LABELS: Record<LibraryTheme, string> = {
  HISTORY: 'Histoire',
  SPIRITUALITY: 'Spiritualité',
  POLITICS: 'Politique',
  NOVEL: 'Roman',
  PHILOSOPHY: 'Philosophie',
};

export type ListLibraryParams = {
  theme?: LibraryTheme;
  page?: number;
  limit?: number;
};

export async function listLibraryBooks(
  params: ListLibraryParams = {},
): Promise<LibraryPage> {
  const q = new URLSearchParams();
  if (params.theme) q.set('theme', params.theme);
  q.set('page', String(params.page ?? 1));
  q.set('limit', String(params.limit ?? 10));
  return api.get(`/library?${q}`, libraryPageSchema);
}

export async function getLibraryBook(id: string): Promise<LibraryBook> {
  return api.get(`/library/${id}`, libraryBookSchema);
}
