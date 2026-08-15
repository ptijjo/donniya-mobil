import { fireEvent, waitFor } from '@testing-library/react-native';

import { ProjectsListScreen } from '@/features/projects/screens/ProjectsListScreen';
import { API, http, jsonOk } from '@/test/msw/http';
import { server } from '@/test/msw/server';
import { renderWithProviders } from '@/test/render';

const group = {
  id: 'clgroup01example000000000001',
  name: 'Apprendre ensemble',
  ownerId: 'cluser01example0000000000001',
  memberCount: 3,
  isMember: true,
  createdAt: '2026-08-13T17:00:00Z',
};

const project = {
  id: 'clproj01example0000000000001',
  groupId: group.id,
  groupName: group.name,
  name: 'Cercle de lecture',
  description: 'Lire et transmettre.',
  status: 'OPEN' as const,
  ownerId: group.ownerId,
  memberCount: 2,
  isMember: false,
  createdAt: '2026-08-13T17:00:00Z',
};

describe('ProjectsListScreen', () => {
  it('filtre la liste par groupe', async () => {
    let lastGroupId: string | null = null;
    server.use(
      http.get(`${API}/groups`, () =>
        jsonOk({ items: [group], page: 1, limit: 50, total: 1, totalPages: 1 }),
      ),
      http.get(`${API}/projects`, ({ request }) => {
        const url = new URL(request.url);
        lastGroupId = url.searchParams.get('groupId');
        const items = lastGroupId && lastGroupId !== group.id ? [] : [project];
        return jsonOk({
          items,
          page: 1,
          limit: 10,
          total: items.length,
          totalPages: items.length ? 1 : 0,
        });
      }),
    );

    const screen = renderWithProviders(<ProjectsListScreen />);
    await screen.findByText('Cercle de lecture');
    expect(screen.getByTestId('chip-Tout')).toBeTruthy();
    fireEvent.press(screen.getByTestId(`chip-${group.name}`));
    await waitFor(() => {
      expect(lastGroupId).toBe(group.id);
    });
    expect(screen.getByText('Cercle de lecture')).toBeTruthy();
  });
});
