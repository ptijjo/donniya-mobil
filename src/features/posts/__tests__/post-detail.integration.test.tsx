import { fireEvent, waitFor } from '@testing-library/react-native';

import { PostDetailScreen } from '@/features/posts/screens/PostDetailScreen';
import { API, http, jsonOk, post } from '@/test/msw/http';
import { server } from '@/test/msw/server';
import { renderWithProviders } from '@/test/render';

const comment = {
  id: 'clcomment01example000000001',
  postId: post.id,
  userId: post.userId,
  username: 'bob',
  body: 'Un commentaire utile.',
  status: 'published',
  likeCount: 0,
  likedByMe: false,
  createdAt: '2026-08-13T17:05:00Z',
};

describe('PostDetailScreen', () => {
  beforeEach(() => {
    (global as { __routeParams?: Record<string, string> }).__routeParams = { id: post.id };
  });

  afterEach(() => {
    delete (global as { __routeParams?: Record<string, string> }).__routeParams;
  });

  it('charge le post, les commentaires, et envoie un commentaire', async () => {
    let created = false;
    let liked = false;
    let saved = false;
    server.use(
      http.get(`${API}/posts/${post.id}`, () => jsonOk(post)),
      http.get(`${API}/posts/${post.id}/comments`, () => jsonOk([comment])),
      http.post(`${API}/posts/${post.id}/comments`, async ({ request }) => {
        const body = (await request.json()) as { body: string };
        expect(body.body).toBe('Ma réponse');
        created = true;
        return jsonOk({ ...comment, id: 'clcomment02example000000002', body: body.body }, 201);
      }),
      http.post(`${API}/posts/${post.id}/like`, () => {
        liked = true;
        return jsonOk({ message: 'Like enregistré' });
      }),
      http.post(`${API}/posts/${post.id}/save`, () => {
        saved = true;
        return jsonOk({ message: 'Publication sauvegardée' });
      }),
    );

    const screen = renderWithProviders(<PostDetailScreen />);
    await screen.findByText(post.body);
    await screen.findByText('Un commentaire utile.');
    fireEvent.press(screen.getByTestId(`like-${post.id}`));
    fireEvent.press(screen.getByTestId(`save-${post.id}`));

    fireEvent.changeText(screen.getByTestId('input-Ta réponse'), 'Ma réponse');
    fireEvent.press(screen.getByTestId('button-Répondre'));

    await waitFor(() => {
      expect(created).toBe(true);
      expect(liked).toBe(true);
      expect(saved).toBe(true);
    });
  });
});
