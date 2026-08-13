import { fireEvent } from '@testing-library/react-native';

import { LibraryListScreen } from '@/features/library/screens/LibraryListScreen';
import { API, http, jsonOk, libraryBook } from '@/test/msw/http';
import { server } from '@/test/msw/server';
import { renderWithProviders } from '@/test/render';

describe('LibraryListScreen', () => {
  it('affiche les ouvrages et la pagination', async () => {
    server.use(
      http.get(`${API}/library`, ({ request }) => {
        const url = new URL(request.url);
        const page = Number(url.searchParams.get('page') ?? '1');
        if (page === 2) {
          return jsonOk({
            items: [{ ...libraryBook, id: 'clbook02', title: 'Page Deux Livre' }],
            page: 2,
            limit: 10,
            total: 11,
            totalPages: 2,
          });
        }
        return jsonOk({
          items: [libraryBook],
          page: 1,
          limit: 10,
          total: 11,
          totalPages: 2,
        });
      }),
    );
    const screen = renderWithProviders(<LibraryListScreen />);
    await screen.findByText('Les Âmes du peuple noir');
    fireEvent.press(screen.getByTestId('pagination-next'));
    await screen.findByText('Page Deux Livre');
  });
});
