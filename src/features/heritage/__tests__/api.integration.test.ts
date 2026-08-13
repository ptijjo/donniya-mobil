import {
  getHeritageFigure,
  listHeritageFigures,
} from '@/features/heritage/api';
import { API, heritageFigure, http, jsonError, jsonOk } from '@/test/msw/http';
import { server } from '@/test/msw/server';

const heritagePage = {
  items: [heritageFigure],
  page: 1,
  limit: 10,
  total: 1,
  totalPages: 1,
};

describe('heritage api', () => {
  it('liste les figures paginées et parse data', async () => {
    server.use(http.get(`${API}/heritage`, () => jsonOk(heritagePage)));
    await expect(listHeritageFigures()).resolves.toEqual(
      expect.objectContaining({
        total: 1,
        totalPages: 1,
        items: [
          expect.objectContaining({
            id: heritageFigure.id,
            name: 'Mansa Musa',
            era: 'MEDIEVAL',
            role: 'HERO',
          }),
        ],
      }),
    );
  });

  it('envoie page, limit, era et role', async () => {
    server.use(
      http.get(`${API}/heritage`, ({ request }) => {
        const url = new URL(request.url);
        expect(url.searchParams.get('era')).toBe('COLONIAL');
        expect(url.searchParams.get('role')).toBe('RESISTANT');
        expect(url.searchParams.get('page')).toBe('2');
        expect(url.searchParams.get('limit')).toBe('10');
        return jsonOk({ ...heritagePage, items: [], page: 2, total: 0, totalPages: 0 });
      }),
    );
    await expect(
      listHeritageFigures({ era: 'COLONIAL', role: 'RESISTANT', page: 2 }),
    ).resolves.toMatchObject({ page: 2, items: [] });
  });

  it('détail figure', async () => {
    server.use(
      http.get(`${API}/heritage/${heritageFigure.id}`, () => jsonOk(heritageFigure)),
    );
    await expect(getHeritageFigure(heritageFigure.id)).resolves.toMatchObject({
      id: heritageFigure.id,
      body: heritageFigure.body,
    });
  });

  it('propage error.code not_found', async () => {
    server.use(
      http.get(`${API}/heritage/missing`, () =>
        jsonError(404, 'not_found', 'figure patrimoniale introuvable'),
      ),
    );
    await expect(getHeritageFigure('missing')).rejects.toMatchObject({
      code: 'not_found',
    });
  });
});
