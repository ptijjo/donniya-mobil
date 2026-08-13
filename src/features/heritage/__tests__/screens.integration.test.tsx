import { fireEvent } from '@testing-library/react-native';

import { HeritageListScreen } from '@/features/heritage/screens/HeritageListScreen';
import { KnowledgeHubScreen } from '@/features/heritage/screens/KnowledgeHubScreen';
import { API, heritageFigure, http, jsonOk } from '@/test/msw/http';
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
    fireEvent.press(screen.getByTestId('pagination-next'));
    await screen.findByText('Page Deux');
  });
});

describe('KnowledgeHubScreen', () => {
  it('propose Héros et Bibliothèque', () => {
    const screen = renderWithProviders(<KnowledgeHubScreen />);
    expect(screen.getByTestId('hub-heritage')).toBeTruthy();
    expect(screen.getByTestId('hub-library')).toBeTruthy();
    expect(screen.getByText('Savoir')).toBeTruthy();
  });
});
