import { getLibraryBook, listLibraryBooks } from '@/features/library/api';
import { API, http, jsonError, jsonOk, libraryBook } from '@/test/msw/http';
import { server } from '@/test/msw/server';

const libraryPage = {
  items: [libraryBook],
  page: 1,
  limit: 10,
  total: 1,
  totalPages: 1,
};

describe('library api', () => {
  it('liste les ouvrages paginés et parse data', async () => {
    server.use(http.get(`${API}/library`, () => jsonOk(libraryPage)));
    await expect(listLibraryBooks()).resolves.toEqual(
      expect.objectContaining({
        total: 1,
        items: [
          expect.objectContaining({
            id: libraryBook.id,
            title: 'Les Âmes du peuple noir',
            theme: 'HISTORY',
          }),
        ],
      }),
    );
  });

  it('envoie theme, page et limit', async () => {
    server.use(
      http.get(`${API}/library`, ({ request }) => {
        const url = new URL(request.url);
        expect(url.searchParams.get('theme')).toBe('SPIRITUALITY');
        expect(url.searchParams.get('page')).toBe('3');
        expect(url.searchParams.get('limit')).toBe('10');
        return jsonOk({ ...libraryPage, items: [], page: 3, total: 0, totalPages: 0 });
      }),
    );
    await expect(
      listLibraryBooks({ theme: 'SPIRITUALITY', page: 3 }),
    ).resolves.toMatchObject({ page: 3, items: [] });
  });

  it('détail ouvrage', async () => {
    server.use(
      http.get(`${API}/library/${libraryBook.id}`, () => jsonOk(libraryBook)),
    );
    await expect(getLibraryBook(libraryBook.id)).resolves.toMatchObject({
      authorName: 'W.E.B. Du Bois',
      summary: libraryBook.summary,
    });
  });

  it('propage error.code not_found', async () => {
    server.use(
      http.get(`${API}/library/missing`, () =>
        jsonError(404, 'not_found', 'ouvrage introuvable'),
      ),
    );
    await expect(getLibraryBook('missing')).rejects.toMatchObject({
      code: 'not_found',
    });
  });
});
