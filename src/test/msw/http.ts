import { HttpResponse } from '@/test/msw/server';

export { http } from '@/test/msw/server';

export const API = 'http://127.0.0.1:9090';

export function jsonOk(data: unknown, status = 200) {
  return HttpResponse.json({ data }, { status });
}

export function jsonError(status: number, code: string, message: string) {
  return HttpResponse.json({ error: { code, message } }, { status });
}

export const tokens = {
  accessToken: 'access-token-1',
  refreshToken: 'refresh-token-1',
  sessionId: 'clsession01example0000000001',
};

export const profile = {
  id: 'cluser01example0000000000001',
  email: 'a@b.com',
  username: 'alice',
  bio: 'Bio de test',
  avatarUrl: '',
  country: 'France',
  city: 'Paris',
  interests: ['histoire'],
  onboardingCompleted: true,
  charterAccepted: true,
  role: 'USER' as const,
};

export const categoryAxis = {
  id: 'clcat01axehistoire0000000001',
  slug: 'histoire-patrimoine',
  name: 'Histoire & Patrimoine',
  sortOrder: 1,
};

export const category = {
  id: 'clcat01royaumes00000000000001',
  slug: 'royaumes-empires',
  name: 'Royaumes & Empires',
  sortOrder: 1,
  parentId: categoryAxis.id,
};

export const post = {
  id: 'clpost01example0000000000001',
  userId: profile.id,
  username: 'alice',
  avatarUrl: 'https://cdn.example.com/avatars/alice.webp',
  intentions: ['Apprendre', 'Débattre'],
  categoryId: category.id,
  body: 'Les racines de l’histoire sont vivantes.',
  status: 'published',
  likeCount: 2,
  commentCount: 1,
  likedByMe: false,
  savedByMe: false,
  createdAt: '2026-08-13T17:00:00Z',
  updatedAt: '2026-08-13T17:00:00Z',
};

export const heritageFigure = {
  id: 'clherit01mansamusaxxxxxxxx01',
  name: 'Mansa Musa',
  body: 'Empereur du Mali au XIVe siècle, célèbre pour son pèlerinage à La Mecque.',
  era: 'MEDIEVAL' as const,
  role: 'HERO' as const,
  savedByMe: false,
  imageUrl:
    'https://pub-e024a6c1341f42c284dadb38c1f65276.r2.dev/images/posts/814abeb1-348a-40b1-b7d7-5a0ae6f3ed81/b23c879d-eb02-42bf-a7ef-40c2a4329843.webp',
};

export const libraryBook = {
  id: 'clbook01duboisxxxxxxxxx00001',
  authorName: 'W.E.B. Du Bois',
  title: 'Les Âmes du peuple noir',
  summary: 'Double conscience et cartographie de l’expérience noire américaine.',
  coverUrl: 'https://covers.openlibrary.org/b/id/6564090-L.jpg',
  theme: 'HISTORY' as const,
  savedByMe: false,
};
