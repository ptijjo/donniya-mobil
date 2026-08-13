import { fireEvent, waitFor } from '@testing-library/react-native';

import { NotificationsScreen } from '@/features/notifications/screens/NotificationsScreen';
import { API, http, jsonOk } from '@/test/msw/http';
import { server } from '@/test/msw/server';
import { renderWithProviders } from '@/test/render';

describe('NotificationsScreen', () => {
  it('affiche le libellé FR et marque tout comme lu', async () => {
    let marked = false;
    server.use(
      http.get(`${API}/notifications`, () =>
        jsonOk([
          {
            id: 'clnotif01example00000000001',
            type: 'post_like',
            payload: '{"postId":"p1","fromUserId":"u2"}',
            read: false,
            createdAt: '2026-08-13T17:00:00Z',
          },
          {
            id: 'clnotif02example00000000002',
            type: 'comment',
            payload: '{}',
            read: true,
            createdAt: '2026-08-13T16:00:00Z',
          },
          {
            id: 'clnotif03example00000000003',
            type: 'comment_reply',
            payload: '{}',
            read: true,
            createdAt: '2026-08-13T15:00:00Z',
          },
          {
            id: 'clnotif04example00000000004',
            type: 'moderation',
            payload: '{}',
            read: true,
            createdAt: '2026-08-13T14:00:00Z',
          },
        ]),
      ),
      http.post(`${API}/notifications/read-all`, () => {
        marked = true;
        return jsonOk({ message: 'Toutes les notifications sont lues' });
      }),
      http.patch(`${API}/notifications/clnotif01example00000000001/read`, () =>
        jsonOk({ message: 'Notification lue' }),
      ),
    );

    const screen = renderWithProviders(<NotificationsScreen />);
    await screen.findByText('Quelqu’un a aimé ta publication');
    expect(screen.getByText('Nouveau commentaire sur ta publication')).toBeTruthy();
    expect(screen.getByText('Quelqu’un a répondu à ton commentaire')).toBeTruthy();
    expect(screen.getByText('Action de modération sur ton compte')).toBeTruthy();

    fireEvent.press(screen.getByText('Quelqu’un a aimé ta publication'));
    fireEvent.press(screen.getByTestId('link-Tout marquer comme lu'));
    await waitFor(() => {
      expect(marked).toBe(true);
    });
  });
});
