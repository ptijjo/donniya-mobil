import {
  deletePost,
  getPost,
  likePost,
  listPosts,
  listSavedPosts,
  savePost,
  unlikePost,
  unsavePost,
} from '@/features/posts/api';
import { getUser, updateMe } from '@/features/users/api';
import { likeComment, unlikeComment } from '@/features/comments/api';
import { createSanction } from '@/features/moderation/api';
import { markNotificationRead, notificationLabel } from '@/features/notifications/api';
import { API, http, jsonOk, post, profile } from '@/test/msw/http';
import { server } from '@/test/msw/server';

describe('contrats API restants', () => {
  it('posts like/unlike/save/unsave/delete et get', async () => {
    server.use(
      http.get(`${API}/posts/${post.id}`, () => jsonOk(post)),
      http.post(`${API}/posts/${post.id}/like`, () => jsonOk({ message: 'Like enregistré' })),
      http.delete(`${API}/posts/${post.id}/like`, () => jsonOk({ message: 'Like retiré' })),
      http.post(`${API}/posts/${post.id}/save`, () => jsonOk({ message: 'Publication sauvegardée' })),
      http.delete(`${API}/posts/${post.id}/save`, () => jsonOk({ message: 'Sauvegarde retirée' })),
      http.delete(`${API}/posts/${post.id}`, () => jsonOk({ message: 'Publication supprimée' })),
    );
    await expect(getPost(post.id)).resolves.toMatchObject({ id: post.id, body: post.body });
    await expect(likePost(post.id)).resolves.toMatchObject({ message: 'Like enregistré' });
    await expect(unlikePost(post.id)).resolves.toMatchObject({ message: 'Like retiré' });
    await expect(savePost(post.id)).resolves.toMatchObject({ message: 'Publication sauvegardée' });
    await expect(unsavePost(post.id)).resolves.toMatchObject({ message: 'Sauvegarde retirée' });
    await expect(deletePost(post.id)).resolves.toMatchObject({ message: 'Publication supprimée' });
  });

  it('liste posts par authorId et posts sauvegardés', async () => {
    server.use(
      http.get(`${API}/posts`, ({ request }) => {
        const url = new URL(request.url);
        expect(url.searchParams.get('authorId')).toBe(profile.id);
        return jsonOk([post]);
      }),
      http.get(`${API}/posts/saved`, ({ request }) => {
        const url = new URL(request.url);
        expect(url.searchParams.get('page')).toBe('1');
        return jsonOk([{ ...post, savedByMe: true }]);
      }),
    );
    await expect(listPosts({ authorId: profile.id })).resolves.toEqual([
      expect.objectContaining({ id: post.id, userId: profile.id }),
    ]);
    await expect(listSavedPosts()).resolves.toEqual([
      expect.objectContaining({ id: post.id, savedByMe: true }),
    ]);
  });

  it('comments like/unlike, users get/patch, sanctions, notif lue', async () => {
    server.use(
      http.post(`${API}/comments/c1/like`, () => jsonOk({ message: 'Like enregistré' })),
      http.delete(`${API}/comments/c1/like`, () => jsonOk({ message: 'Like retiré' })),
      http.get(`${API}/users/${profile.id}`, () => jsonOk({ ...profile, email: undefined, role: undefined })),
      http.patch(`${API}/users/me`, () => jsonOk(profile)),
      http.post(`${API}/moderation/sanctions`, async ({ request }) => {
        const body = (await request.json()) as { type: string; userId: string };
        expect(body.type).toBe('warning');
        return jsonOk({
          id: 'clsanc01example000000000001',
          userId: body.userId,
          moderatorId: 'clmod01',
          type: 'warning',
          reason: 'rappel',
          createdAt: '2026-08-13T17:00:00Z',
        }, 201);
      }),
      http.patch(`${API}/notifications/n1/read`, () => jsonOk({ message: 'Notification lue' })),
    );
    await expect(likeComment('c1')).resolves.toMatchObject({ message: 'Like enregistré' });
    await expect(unlikeComment('c1')).resolves.toMatchObject({ message: 'Like retiré' });
    await expect(getUser(profile.id)).resolves.toMatchObject({ username: 'alice' });
    await expect(updateMe({ bio: 'x' })).resolves.toMatchObject({ username: 'alice' });
    await expect(
      createSanction({ userId: profile.id, type: 'warning', reason: 'rappel' }),
    ).resolves.toMatchObject({ type: 'warning' });
    await expect(markNotificationRead('n1')).resolves.toMatchObject({ message: 'Notification lue' });
    expect(notificationLabel({ id: 'x', type: 'autre', payload: '{}', read: true, createdAt: '' })).toBe(
      'Nouvelle notification',
    );
  });
});
