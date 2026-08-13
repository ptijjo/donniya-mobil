import { uploadAvatar } from '@/features/users/api';
import { API, http, jsonOk, profile } from '@/test/msw/http';
import { server } from '@/test/msw/server';

describe('uploadAvatar', () => {
  it('envoie un multipart avatar et parse le profil', async () => {
    server.use(
      http.post(`${API}/users/me/avatar`, async ({ request }) => {
        const contentType = request.headers.get('content-type') ?? '';
        expect(contentType.includes('application/json')).toBe(false);
        const body = await request.formData();
        expect(body.get('avatar')).toBeTruthy();
        return jsonOk({
          ...profile,
          avatarUrl: 'https://cdn.example.com/avatars/alice.webp',
        });
      }),
    );

    await expect(
      uploadAvatar({
        uri: 'file:///avatar-test.jpg',
        mimeType: 'image/jpeg',
        fileName: 'avatar-test.jpg',
      }),
    ).resolves.toMatchObject({
      avatarUrl: 'https://cdn.example.com/avatars/alice.webp',
    });
  });
});
