import { listGroups, joinGroup } from '@/features/groups/api';
import { API, http, jsonOk } from '@/test/msw/http';
import { server } from '@/test/msw/server';

const group = {
  id: 'clgroup01example000000000001',
  name: 'Apprendre ensemble',
  description: 'Cercles pour apprendre.',
  ownerId: 'cluser01example0000000000001',
  memberCount: 3,
  isMember: false,
  createdAt: '2026-08-13T17:00:00Z',
};

describe('groups api', () => {
  it('liste et rejoint un groupe', async () => {
    server.use(
      http.get(`${API}/groups`, () =>
        jsonOk({ items: [group], page: 1, limit: 10, total: 1, totalPages: 1 }),
      ),
      http.post(`${API}/groups/${group.id}/membership`, () =>
        jsonOk({ ...group, isMember: true, memberCount: 4 }),
      ),
    );

    await expect(listGroups()).resolves.toMatchObject({
      total: 1,
      items: [{ name: 'Apprendre ensemble' }],
    });
    await expect(joinGroup(group.id)).resolves.toMatchObject({ isMember: true, memberCount: 4 });
  });
});
