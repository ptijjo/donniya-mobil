import { listProjects } from '@/features/projects/api';
import { API, http, jsonOk } from '@/test/msw/http';
import { server } from '@/test/msw/server';

const project = {
  id: 'clproj01example0000000000001',
  groupId: 'clgroup01example000000000001',
  groupName: 'Apprendre ensemble',
  name: 'Cercle de lecture',
  description: 'Lire et transmettre.',
  status: 'OPEN' as const,
  ownerId: 'cluser01example0000000000001',
  memberCount: 2,
  isMember: false,
  createdAt: '2026-08-13T17:00:00Z',
};

describe('projects api', () => {
  it('liste les projets', async () => {
    server.use(
      http.get(`${API}/projects`, ({ request }) => {
        const url = new URL(request.url);
        expect(url.searchParams.get('page')).toBe('1');
        return jsonOk({ items: [project], page: 1, limit: 10, total: 1, totalPages: 1 });
      }),
    );

    await expect(listProjects()).resolves.toMatchObject({
      items: [{ name: 'Cercle de lecture', status: 'OPEN' }],
    });
  });

  it('filtre par groupId', async () => {
    server.use(
      http.get(`${API}/projects`, ({ request }) => {
        const url = new URL(request.url);
        expect(url.searchParams.get('groupId')).toBe(project.groupId);
        return jsonOk({ items: [project], page: 1, limit: 10, total: 1, totalPages: 1 });
      }),
    );

    await expect(listProjects({ groupId: project.groupId })).resolves.toMatchObject({
      items: [{ groupId: project.groupId }],
    });
  });
});
