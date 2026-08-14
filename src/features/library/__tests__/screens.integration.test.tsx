import { fireEvent, waitFor } from '@testing-library/react-native';
import { Share } from 'react-native';

import { LibraryDetailScreen } from '@/features/library/screens/LibraryDetailScreen';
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
    expect(screen.getByTestId('library-search')).toBeTruthy();
    expect(screen.getByTestId(`library-save-${libraryBook.id}`)).toBeTruthy();
    fireEvent.press(screen.getByTestId('pagination-next'));
    await screen.findByText('Page Deux Livre');
  });

  it('recherche et enregistre un ouvrage', async () => {
    let saved = false;
    let lastQ: string | null = null;
    server.use(
      http.get(`${API}/library`, ({ request }) => {
        const url = new URL(request.url);
        lastQ = url.searchParams.get('q');
        const items =
          lastQ && !libraryBook.title.toLowerCase().includes(lastQ.toLowerCase())
            ? []
            : [{ ...libraryBook, savedByMe: saved }];
        return jsonOk({
          items,
          page: 1,
          limit: 10,
          total: items.length,
          totalPages: items.length ? 1 : 0,
        });
      }),
      http.post(`${API}/library/${libraryBook.id}/save`, () => {
        saved = true;
        return jsonOk({ message: 'Ouvrage enregistré' });
      }),
    );

    const screen = renderWithProviders(<LibraryListScreen />);
    await screen.findByText(libraryBook.title);
    fireEvent.changeText(screen.getByTestId('library-search'), 'Âmes');
    await waitFor(() => expect(lastQ).toBe('Âmes'));
    fireEvent.press(screen.getByTestId(`library-save-${libraryBook.id}`));
    await waitFor(() => expect(saved).toBe(true));
  });
});

describe('LibraryDetailScreen', () => {
  beforeEach(() => {
    (global as { __routeParams?: Record<string, string> }).__routeParams = {
      id: libraryBook.id,
    };
  });

  afterEach(() => {
    delete (global as { __routeParams?: Record<string, string> }).__routeParams;
  });

  it('affiche la lecture style article et partage', async () => {
    const shareSpy = jest.spyOn(Share, 'share').mockResolvedValue({
      action: Share.sharedAction,
      activityType: undefined,
    });
    server.use(http.get(`${API}/library/${libraryBook.id}`, () => jsonOk(libraryBook)));

    const screen = renderWithProviders(<LibraryDetailScreen />);
    await screen.findByText(libraryBook.title);
    expect(screen.getByText('Histoire')).toBeTruthy();
    expect(screen.getByText(libraryBook.authorName)).toBeTruthy();
    expect(screen.getByText(/min de lecture/)).toBeTruthy();
    expect(screen.getByText('Introduction')).toBeTruthy();
    expect(screen.getByText(libraryBook.summary)).toBeTruthy();
    expect(screen.queryByText('Partager')).toBeTruthy();
    expect(screen.queryByLabelText('Aimer')).toBeNull();
    expect(screen.queryByLabelText('Commenter')).toBeNull();

    fireEvent.press(screen.getByTestId('library-share'));
    await waitFor(() => {
      expect(shareSpy).toHaveBeenCalled();
    });
    shareSpy.mockRestore();
  });
});
