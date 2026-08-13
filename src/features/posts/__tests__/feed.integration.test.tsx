import { fireEvent, waitFor } from '@testing-library/react-native';

import { FeedScreen } from '@/features/posts/screens/FeedScreen';
import { API, category, http, jsonError, jsonOk, post, profile } from '@/test/msw/http';
import { server } from '@/test/msw/server';
import { renderWithProviders } from '@/test/render';

function stubFeed(posts: unknown[] | 'error' = [post]) {
  server.use(
    http.get(`${API}/users/me`, () => jsonOk(profile)),
    http.get(`${API}/categories`, () => jsonOk([category])),
    http.get(`${API}/notifications`, () => jsonOk([])),
    http.get(`${API}/posts`, ({ request }) => {
      const url = new URL(request.url);
      expect(url.searchParams.get('page')).toBe('1');
      if (posts === 'error') {
        return jsonError(403, 'onboarding_required', 'Complétez l\'onboarding pour continuer');
      }
      return jsonOk(posts);
    }),
  );
}

describe('FeedScreen', () => {
  it('affiche le fil chronologique renvoyé par l’API', async () => {
    stubFeed();
    const screen = renderWithProviders(<FeedScreen />);
    await screen.findByText(post.body);
    expect(screen.getByText('alice')).toBeTruthy();
    expect(screen.getByText('Apprendre')).toBeTruthy();
    expect(screen.getByText('2')).toBeTruthy();
    expect(screen.getByText('1')).toBeTruthy();
    expect(screen.getByTestId(`feed-report-${post.id}`)).toBeTruthy();
    expect(screen.getByText('Discussions de la communauté')).toBeTruthy();
    expect(screen.getByText('Thèmes')).toBeTruthy();
    expect(screen.getByText('Fil')).toBeTruthy();
    expect(screen.getByTestId('feed-avatar')).toBeTruthy();
    expect(screen.getByTestId('button-Publier')).toBeTruthy();
  });

  it('permet de liker et signaler depuis la carte', async () => {
    let liked = false;
    stubFeed();
    server.use(
      http.post(`${API}/posts/${post.id}/like`, () => {
        liked = true;
        return jsonOk({ message: 'Like enregistré' });
      }),
    );

    const screen = renderWithProviders(<FeedScreen />);
    await screen.findByText(post.body);
    fireEvent.press(screen.getByTestId(`feed-like-${post.id}`));
    await waitFor(() => expect(liked).toBe(true));

    fireEvent.press(screen.getByTestId(`feed-report-${post.id}`));
    await waitFor(() => {
      const { __router } = require('expo-router') as {
        __router: { push: jest.Mock };
      };
      expect(__router.push).toHaveBeenCalledWith({
        pathname: '/(app)/report',
        params: { targetType: 'post', targetId: post.id },
      });
    });
  });

  it('affiche onboarding_required', async () => {
    stubFeed('error');
    const screen = renderWithProviders(<FeedScreen />);
    await screen.findByText('Complétez l\'onboarding pour continuer');
  });
});
