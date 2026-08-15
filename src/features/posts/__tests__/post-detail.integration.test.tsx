import { fireEvent, waitFor } from '@testing-library/react-native';

import { PostDetailScreen } from '@/features/posts/screens/PostDetailScreen';
import { API, category, categoryAxis, http, jsonOk, post, profile } from '@/test/msw/http';
import { server } from '@/test/msw/server';
import { renderWithProviders } from '@/test/render';

const comment = {
  id: 'clcomment01example000000001',
  postId: post.id,
  userId: post.userId,
  username: 'bob',
  body: 'Un commentaire utile.',
  status: 'published',
  likeCount: 2,
  likedByMe: false,
  createdAt: '2026-08-13T17:05:00Z',
};

const reply = {
  id: 'clcomment02reply00000000001',
  postId: post.id,
  userId: 'cluser02',
  username: 'cara',
  parentId: comment.id,
  body: 'Une réponse au fil.',
  status: 'published',
  likeCount: 0,
  likedByMe: false,
  createdAt: '2026-08-13T17:10:00Z',
};

describe('PostDetailScreen', () => {
  beforeEach(() => {
    (global as { __routeParams?: Record<string, string> }).__routeParams = { id: post.id };
  });

  afterEach(() => {
    delete (global as { __routeParams?: Record<string, string> }).__routeParams;
  });

  it('affiche le débat, like/save, et envoie un commentaire', async () => {
    let created = false;
    let liked = false;
    let saved = false;
    let commentLiked = false;
    server.use(
      http.get(`${API}/posts/${post.id}`, () => jsonOk(post)),
      http.get(`${API}/categories`, () => jsonOk([categoryAxis, category])),
      http.get(`${API}/posts/${post.id}/comments`, () => jsonOk([comment, reply])),
      http.post(`${API}/posts/${post.id}/comments`, async ({ request }) => {
        const body = (await request.json()) as { body: string };
        expect(body.body).toBe('Ma réponse');
        created = true;
        return jsonOk({ ...comment, id: 'clcomment03example000000003', body: body.body }, 201);
      }),
      http.post(`${API}/posts/${post.id}/like`, () => {
        liked = true;
        return jsonOk({ message: 'Like enregistré' });
      }),
      http.post(`${API}/posts/${post.id}/save`, () => {
        saved = true;
        return jsonOk({ message: 'Publication sauvegardée' });
      }),
      http.post(`${API}/comments/${comment.id}/like`, () => {
        commentLiked = true;
        return jsonOk({ message: 'Like commentaire' });
      }),
    );

    const screen = renderWithProviders(<PostDetailScreen />);
    await screen.findByText('Débat');
    await screen.findByText(post.body);
    expect(screen.getByText('Royaumes & Empires')).toBeTruthy();
    expect(screen.getByText('Populaires')).toBeTruthy();
    expect(screen.getByText('Récents')).toBeTruthy();
    expect(screen.queryByText('Pour')).toBeNull();
    expect(screen.queryByText('Contre')).toBeNull();
    await screen.findByText('Un commentaire utile.');
    expect(screen.getByText('Voir 1 réponse')).toBeTruthy();

    fireEvent.press(screen.getByTestId('debate-menu'));
    fireEvent.press(screen.getByTestId(`like-${post.id}`));
    fireEvent.press(screen.getByTestId('button-Suivre'));
    fireEvent.press(screen.getByTestId(`comment-like-${comment.id}`));

    fireEvent.changeText(screen.getByTestId('input-débat-réponse'), 'Ma réponse');
    fireEvent.press(screen.getByTestId('button-Envoyer'));

    await waitFor(() => {
      expect(created).toBe(true);
      expect(liked).toBe(true);
      expect(saved).toBe(true);
      expect(commentLiked).toBe(true);
    });
  });

  it('ouvre le signalement d’un commentaire', async () => {
    server.use(
      http.get(`${API}/posts/${post.id}`, () => jsonOk(post)),
      http.get(`${API}/categories`, () => jsonOk([categoryAxis, category])),
      http.get(`${API}/posts/${post.id}/comments`, () => jsonOk([comment])),
    );

    const screen = renderWithProviders(<PostDetailScreen />);
    await screen.findByText('Un commentaire utile.');
    fireEvent.press(screen.getByTestId(`comment-report-${comment.id}`));

    const { __router } = require('expo-router') as {
      __router: { push: jest.Mock };
    };
    expect(__router.push).toHaveBeenCalledWith({
      pathname: '/(app)/report',
      params: { targetType: 'comment', targetId: comment.id },
    });
  });

  it('ouvre le signalement de l’auteur depuis le menu', async () => {
    const otherPost = { ...post, userId: 'cluser02example0000000000002', username: 'bob' };
    server.use(
      http.get(`${API}/posts/${post.id}`, () => jsonOk(otherPost)),
      http.get(`${API}/categories`, () => jsonOk([categoryAxis, category])),
      http.get(`${API}/posts/${post.id}/comments`, () => jsonOk([])),
      http.get(`${API}/users/me`, () => jsonOk(profile)),
    );

    const screen = renderWithProviders(<PostDetailScreen />);
    await screen.findByText(otherPost.body);
    fireEvent.press(screen.getByTestId('debate-menu'));
    fireEvent.press(screen.getByTestId('debate-report-author'));

    const { __router } = require('expo-router') as {
      __router: { push: jest.Mock };
    };
    expect(__router.push).toHaveBeenCalledWith({
      pathname: '/(app)/report',
      params: { targetType: 'user', targetId: otherPost.userId },
    });
  });
});
