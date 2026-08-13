import { uploadPostImage } from '@/features/posts/api';
import { API, http, jsonOk, post } from '@/test/msw/http';
import { server } from '@/test/msw/server';

describe('uploadPostImage', () => {
  it('envoie un multipart image et parse le post avec imageUrl webp', async () => {
    server.use(
      http.post(`${API}/posts/${post.id}/image`, async ({ request }) => {
        const contentType = request.headers.get('content-type') ?? '';
        expect(contentType.includes('application/json')).toBe(false);
        const body = await request.formData();
        expect(body.get('image')).toBeTruthy();
        return jsonOk({
          ...post,
          imageUrl: `https://cdn.example.com/posts/${post.id}.webp`,
        });
      }),
    );

    await expect(
      uploadPostImage(post.id, {
        uri: 'file:///post-test.jpg',
        mimeType: 'image/jpeg',
        fileName: 'post-test.jpg',
      }),
    ).resolves.toMatchObject({
      imageUrl: `https://cdn.example.com/posts/${post.id}.webp`,
    });
  });
});
