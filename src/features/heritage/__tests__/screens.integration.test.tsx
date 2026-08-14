import { fireEvent, waitFor } from '@testing-library/react-native';

import { HeritageListScreen } from '@/features/heritage/screens/HeritageListScreen';
import { KnowledgeHubScreen } from '@/features/heritage/screens/KnowledgeHubScreen';
import { API, category, categoryAxis, heritageFigure, http, jsonOk, libraryBook } from '@/test/msw/http';
import { server } from '@/test/msw/server';
import { renderWithProviders } from '@/test/render';

describe('HeritageListScreen', () => {
  it('affiche les figures et la pagination', async () => {
    server.use(
      http.get(`${API}/heritage`, ({ request }) => {
        const url = new URL(request.url);
        const page = Number(url.searchParams.get('page') ?? '1');
        if (page === 2) {
          return jsonOk({
            items: [{ ...heritageFigure, id: 'clherit02', name: 'Page Deux' }],
            page: 2,
            limit: 10,
            total: 11,
            totalPages: 2,
          });
        }
        return jsonOk({
          items: [heritageFigure],
          page: 1,
          limit: 10,
          total: 11,
          totalPages: 2,
        });
      }),
    );
    const screen = renderWithProviders(<HeritageListScreen />);
    await screen.findByText('Mansa Musa');
    expect(screen.getByTestId('pagination-label')).toBeTruthy();
    expect(screen.getByTestId('heritage-search')).toBeTruthy();
    expect(screen.getByTestId(`heritage-save-${heritageFigure.id}`)).toBeTruthy();
    fireEvent.press(screen.getByTestId('pagination-next'));
    await screen.findByText('Page Deux');
  });

  it('recherche et enregistre une figure', async () => {
    let saved = false;
    let lastQ: string | null = null;
    server.use(
      http.get(`${API}/heritage`, ({ request }) => {
        const url = new URL(request.url);
        lastQ = url.searchParams.get('q');
        const items =
          lastQ && !heritageFigure.name.toLowerCase().includes(lastQ.toLowerCase())
            ? []
            : [{ ...heritageFigure, savedByMe: saved }];
        return jsonOk({
          items,
          page: 1,
          limit: 10,
          total: items.length,
          totalPages: items.length ? 1 : 0,
        });
      }),
      http.post(`${API}/heritage/${heritageFigure.id}/save`, () => {
        saved = true;
        return jsonOk({ message: 'Figure enregistrée' });
      }),
    );

    const screen = renderWithProviders(<HeritageListScreen />);
    await screen.findByText('Mansa Musa');
    fireEvent.changeText(screen.getByTestId('heritage-search'), 'Mansa');
    await waitFor(() => expect(lastQ).toBe('Mansa'));
    fireEvent.press(screen.getByTestId(`heritage-save-${heritageFigure.id}`));
    await waitFor(() => expect(saved).toBe(true));
  });
});

describe('KnowledgeHubScreen', () => {
  it('affiche Explorer : sujets, ressources et projets (sans événements)', async () => {
    server.use(
      http.get(`${API}/categories`, () => jsonOk([categoryAxis, category])),
      http.get(`${API}/library`, () =>
        jsonOk({
          items: [libraryBook],
          page: 1,
          limit: 10,
          total: 1,
          totalPages: 1,
        }),
      ),
      http.get(`${API}/projects`, () =>
        jsonOk({
          items: [],
          page: 1,
          limit: 10,
          total: 0,
          totalPages: 0,
        }),
      ),
    );

    const screen = renderWithProviders(<KnowledgeHubScreen />);
    expect(screen.getByText('Explorer')).toBeTruthy();
    expect(screen.getByText('Sujets')).toBeTruthy();
    expect(screen.getByText('Ressources')).toBeTruthy();
    expect(screen.getByText('Projets')).toBeTruthy();
    expect(screen.queryByText('Événements')).toBeNull();

    await screen.findByText('Histoire & Patrimoine');
    expect(screen.getByText('Grands axes')).toBeTruthy();
    expect(screen.getByTestId('explore-subject-histoire-patrimoine')).toBeTruthy();

    fireEvent.press(screen.getByTestId('explore-subject-histoire-patrimoine'));
    await screen.findByText('Royaumes & Empires');
    expect(screen.getByTestId('explore-subject-royaumes-empires')).toBeTruthy();

    fireEvent.press(screen.getByText('Ressources'));
    await screen.findByText(libraryBook.title);
    expect(screen.getByText('Ressources mises en avant')).toBeTruthy();
    expect(screen.getByText('Voir tout')).toBeTruthy();
    expect(screen.getByTestId('hub-library')).toBeTruthy();
    expect(screen.getByTestId('hub-heritage')).toBeTruthy();
    expect(screen.getByTestId(`explore-book-save-${libraryBook.id}`)).toBeTruthy();

    fireEvent.press(screen.getByText('Projets'));
    await screen.findByText(/Aucun projet/i);
  });

  it('enregistre un livre depuis Explorer sans ouvrir le détail', async () => {
    let saved = false;
    server.use(
      http.get(`${API}/categories`, () => jsonOk([categoryAxis, category])),
      http.get(`${API}/library`, () =>
        jsonOk({
          items: [{ ...libraryBook, savedByMe: saved }],
          page: 1,
          limit: 10,
          total: 1,
          totalPages: 1,
        }),
      ),
      http.get(`${API}/projects`, () =>
        jsonOk({
          items: [],
          page: 1,
          limit: 10,
          total: 0,
          totalPages: 0,
        }),
      ),
      http.post(`${API}/library/${libraryBook.id}/save`, () => {
        saved = true;
        return jsonOk({ message: 'Ouvrage enregistré' });
      }),
    );

    const screen = renderWithProviders(<KnowledgeHubScreen />);
    fireEvent.press(screen.getByText('Ressources'));
    await screen.findByText(libraryBook.title);
    fireEvent.press(screen.getByTestId(`explore-book-save-${libraryBook.id}`));
    await waitFor(() => expect(saved).toBe(true));
  });
});
