import { fireEvent, waitFor } from '@testing-library/react-native';

import { saveSession } from '@/auth/session';
import { SessionsScreen } from '@/features/auth/screens/SessionsScreen';
import { API, http, jsonOk, tokens } from '@/test/msw/http';
import { server } from '@/test/msw/server';
import { renderWithProviders } from '@/test/render';

const otherSession = {
  id: 'clsession02example0000000002',
  createdAt: '2026-08-13T16:00:00Z',
  userAgent: 'Pixel',
};

describe('SessionsScreen', () => {
  it('liste les sessions et révoque un autre appareil', async () => {
    await saveSession(tokens);
    let revoked = false;
    server.use(
      http.get(`${API}/auth/sessions`, () =>
        jsonOk([
          { id: tokens.sessionId, createdAt: '2026-08-13T17:00:00Z', userAgent: 'Cet appareil' },
          otherSession,
        ]),
      ),
      http.delete(`${API}/auth/sessions/${otherSession.id}`, () => {
        revoked = true;
        return jsonOk({ message: 'Session révoquée' });
      }),
    );

    const screen = renderWithProviders(<SessionsScreen />);
    await screen.findByText(/Pixel/);
    fireEvent.press(screen.getByTestId('button-Révoquer'));

    await waitFor(() => {
      expect(revoked).toBe(true);
    });
  });
});
