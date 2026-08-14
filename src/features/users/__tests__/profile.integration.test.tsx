import { fireEvent, waitFor } from '@testing-library/react-native';

import { getAccessToken, saveSession } from '@/auth/session';
import { ProfileScreen } from '@/features/users/screens/ProfileScreen';
import {
  API,
  heritageFigure,
  http,
  jsonOk,
  libraryBook,
  post,
  profile,
  tokens,
} from '@/test/msw/http';
import { server } from '@/test/msw/server';
import { renderWithProviders } from '@/test/render';

const savedPost = {
  ...post,
  id: 'clpost02saved000000000000001',
  userId: 'cluser99other',
  username: 'bob',
  body: 'Post enregistré d’un autre',
  savedByMe: true,
};

const savedFigure = {
  ...heritageFigure,
  savedByMe: true,
};

const savedBook = {
  ...libraryBook,
  savedByMe: true,
};

describe('ProfileScreen', () => {
  beforeEach(async () => {
    await saveSession(tokens);
    server.use(
      http.get(`${API}/users/me`, () => jsonOk(profile)),
      http.get(`${API}/posts`, ({ request }) => {
        const url = new URL(request.url);
        expect(url.searchParams.get('authorId')).toBe(profile.id);
        return jsonOk([post]);
      }),
      http.get(`${API}/posts/saved`, () => jsonOk([savedPost])),
      http.get(`${API}/heritage/saved`, () =>
        jsonOk({
          items: [savedFigure],
          page: 1,
          limit: 50,
          total: 1,
          totalPages: 1,
        }),
      ),
      http.get(`${API}/library/saved`, () =>
        jsonOk({
          items: [savedBook],
          page: 1,
          limit: 50,
          total: 1,
          totalPages: 1,
        }),
      ),
      http.post(`${API}/auth/logout`, () => jsonOk({ message: 'Déconnexion effectuée' })),
    );
  });

  it('affiche le profil avec publications et enregistrés via API', async () => {
    const screen = renderWithProviders(<ProfileScreen />);
    await screen.findByText('@alice');
    expect(screen.getAllByText('alice').length).toBeGreaterThan(0);
    expect(screen.getByText('Membre actif')).toBeTruthy();
    expect(screen.getByText('Éditer le profil')).toBeTruthy();
    expect(screen.getByTestId('profile-tab-publications')).toBeTruthy();
    expect(screen.getByTestId('profile-tab-enregistres')).toBeTruthy();
    expect(screen.queryByText('Abonnés')).toBeNull();
    expect(screen.queryByText('Abonnements')).toBeNull();
    expect(screen.queryByText('Commentaires')).toBeNull();

    await screen.findByText(post.body);
    expect(screen.getByTestId('profile-settings')).toBeTruthy();

    fireEvent.press(screen.getByTestId('profile-tab-enregistres'));
    expect(screen.getByTestId('chip-Discussions')).toBeTruthy();
    expect(screen.getByTestId('chip-Héros')).toBeTruthy();
    expect(screen.getByTestId('chip-Livres')).toBeTruthy();

    await screen.findByText('Post enregistré d’un autre');
    expect(screen.getByTestId('profile-saved-posts')).toBeTruthy();
    expect(screen.queryByText(savedFigure.name)).toBeNull();
    expect(screen.queryByText(savedBook.title)).toBeNull();

    fireEvent.press(screen.getByTestId('chip-Héros'));
    await screen.findByText(savedFigure.name);
    expect(screen.getByTestId('profile-saved-figures')).toBeTruthy();
    expect(screen.queryByText('Post enregistré d’un autre')).toBeNull();

    fireEvent.press(screen.getByTestId('chip-Livres'));
    await screen.findByText(savedBook.title);
    expect(screen.getByTestId('profile-saved-books')).toBeTruthy();
    expect(screen.queryByText(savedFigure.name)).toBeNull();
  });

  it('déconnexion depuis les réglages purge SecureStore', async () => {
    const screen = renderWithProviders(<ProfileScreen />);
    await screen.findByText('@alice');
    fireEvent.press(screen.getByTestId('profile-settings'));
    fireEvent.press(screen.getByTestId('link-Déconnexion'));

    await waitFor(async () => {
      await expect(getAccessToken()).resolves.toBeNull();
    });
  });
});
