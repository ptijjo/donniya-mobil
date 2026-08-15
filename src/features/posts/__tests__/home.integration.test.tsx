import { fireEvent, waitFor } from '@testing-library/react-native';

import { HomeScreen } from '@/features/posts/screens/HomeScreen';
import {
  API,
  category,
  categoryAxis,
  heritageFigure,
  http,
  jsonOk,
  libraryBook,
  post,
  profile,
} from '@/test/msw/http';
import { server } from '@/test/msw/server';
import { renderWithProviders } from '@/test/render';

describe('HomeScreen', () => {
  beforeEach(() => {
    jest.useFakeTimers({ now: new Date(2026, 0, 1) });
    server.use(
      http.get(`${API}/users/me`, () => jsonOk(profile)),
      http.get(`${API}/notifications`, () => jsonOk([])),
      http.get(`${API}/heritage`, () =>
        jsonOk({
          items: [heritageFigure],
          page: 1,
          limit: 20,
          total: 1,
          totalPages: 1,
        }),
      ),
      http.get(`${API}/library`, () =>
        jsonOk({
          items: [libraryBook],
          page: 1,
          limit: 20,
          total: 1,
          totalPages: 1,
        }),
      ),
      http.get(`${API}/posts`, () => jsonOk([post])),
    );
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('affiche une idée du jour et les liens Continuer (pas un mur de fil)', async () => {
    const screen = renderWithProviders(<HomeScreen />);
    await screen.findByText('Bonjour, alice');
    expect(screen.getByText('Aujourd’hui')).toBeTruthy();
    expect(screen.getByText('Continuer')).toBeTruthy();
    expect(screen.getByTestId('home-link-discussions')).toBeTruthy();
    expect(screen.getByTestId('home-link-explorer')).toBeTruthy();
    expect(screen.queryByTestId('home-link-heros')).toBeNull();
    expect(screen.queryByTestId('home-link-livres')).toBeNull();
    expect(screen.queryByTestId('feed-list')).toBeNull();
    expect(screen.queryByText('Discussions populaires')).toBeNull();

    await screen.findByTestId(`home-featured-figure-${heritageFigure.id}`);
    expect(screen.getByText(heritageFigure.name)).toBeTruthy();
    expect(screen.getByText('Découvrir')).toBeTruthy();
    expect(screen.getByLabelText(`Portrait de ${heritageFigure.name}`)).toBeTruthy();
  });

  it('propose les 4 axes et ouvre Discussions filtrées', async () => {
    server.use(
      http.get(`${API}/categories`, () => jsonOk([categoryAxis, category])),
    );
    const screen = renderWithProviders(<HomeScreen />);
    await screen.findByTestId(`home-axis-${categoryAxis.slug}`);
    fireEvent.press(screen.getByTestId(`home-axis-${categoryAxis.slug}`));
    await waitFor(() => {
      const { __router } = require('expo-router') as {
        __router: { push: jest.Mock };
      };
      expect(__router.push).toHaveBeenCalledWith({
        pathname: '/(app)/discussions',
        params: { category: categoryAxis.slug },
      });
    });
  });

  it('ouvre les discussions depuis Continuer', async () => {
    const screen = renderWithProviders(<HomeScreen />);
    await screen.findByTestId('home-link-discussions');
    fireEvent.press(screen.getByTestId('home-link-discussions'));
    await waitFor(() => {
      const { __router } = require('expo-router') as {
        __router: { push: jest.Mock };
      };
      expect(__router.push).toHaveBeenCalledWith('/(app)/discussions');
    });
  });
});
