import { fireEvent, waitFor } from '@testing-library/react-native';

import { getAccessToken, saveSession } from '@/auth/session';
import { ProfileScreen } from '@/features/users/screens/ProfileScreen';
import { API, http, jsonOk, profile, tokens } from '@/test/msw/http';
import { server } from '@/test/msw/server';
import { renderWithProviders } from '@/test/render';

describe('ProfileScreen', () => {
  it('affiche le profil et déconnexion purge SecureStore', async () => {
    await saveSession(tokens);
    server.use(
      http.get(`${API}/users/me`, () => jsonOk(profile)),
      http.post(`${API}/auth/logout`, () => jsonOk({ message: 'Déconnexion effectuée' })),
    );

    const screen = renderWithProviders(<ProfileScreen />);
    await screen.findByText('alice');
    fireEvent.press(screen.getByTestId('link-Déconnexion'));

    await waitFor(async () => {
      await expect(getAccessToken()).resolves.toBeNull();
    });
  });
});
