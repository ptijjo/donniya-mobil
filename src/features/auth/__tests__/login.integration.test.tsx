import { fireEvent, waitFor } from '@testing-library/react-native';

import { getAccessToken } from '@/auth/session';
import { LoginScreen } from '@/features/auth/screens/LoginScreen';
import { API, http, jsonError, jsonOk, tokens } from '@/test/msw/http';
import { server } from '@/test/msw/server';
import { renderWithProviders } from '@/test/render';

function fillLogin(screen: ReturnType<typeof renderWithProviders>) {
  fireEvent.changeText(screen.getByTestId('input-Email/Pseudo'), 'a@b.com');
  fireEvent.changeText(screen.getByTestId('input-Mot de passe'), 'Abcdefg1!');
  fireEvent.press(screen.getByTestId('button-Connexion'));
}

describe('LoginScreen', () => {
  it('stocke les tokens après un login réussi', async () => {
    server.use(http.post(`${API}/auth/login`, () => jsonOk(tokens)));

    const screen = renderWithProviders(<LoginScreen />);
    fillLogin(screen);

    await waitFor(async () => {
      await expect(getAccessToken()).resolves.toBe(tokens.accessToken);
    });
  });

  it('affiche le message FR si email non vérifié', async () => {
    server.use(
      http.post(`${API}/auth/login`, () =>
        jsonError(403, 'email_not_verified', 'Consultez votre boîte mail pour confirmer votre adresse.'),
      ),
    );

    const screen = renderWithProviders(<LoginScreen />);
    fillLogin(screen);

    await screen.findByText('Consultez votre boîte mail pour confirmer votre adresse.');
    expect(screen.getByTestId("link-Renvoyer l'email de confirmation")).toBeTruthy();
    await expect(getAccessToken()).resolves.toBeNull();
  });

  it('affiche le message banni', async () => {
    server.use(
      http.post(`${API}/auth/login`, () => jsonError(403, 'banned', 'Ce compte est banni.')),
    );

    const screen = renderWithProviders(<LoginScreen />);
    fillLogin(screen);

    await screen.findByText('Ce compte est banni.');
  });

  it('affiche le message suspendu', async () => {
    server.use(
      http.post(`${API}/auth/login`, () =>
        jsonError(403, 'suspended', 'Ce compte est temporairement suspendu'),
      ),
    );

    const screen = renderWithProviders(<LoginScreen />);
    fillLogin(screen);

    await screen.findByText('Ce compte est temporairement suspendu');
  });

  it('propose un œil pour afficher le mot de passe et des exemples dans les champs', () => {
    const screen = renderWithProviders(<LoginScreen />);
    expect(screen.getByLabelText('Donniya')).toBeTruthy();
    expect(screen.getByTestId('button-Connexion')).toBeTruthy();
    expect(screen.getByPlaceholderText('amina ou amina@email.com')).toBeTruthy();
    expect(screen.getByPlaceholderText('Soleil2024!')).toBeTruthy();
    expect(screen.getByLabelText('Afficher le mot de passe')).toBeTruthy();
    expect(screen.queryByText('Afficher')).toBeNull();
    expect(screen.getByTestId('link-Créer un compte')).toBeTruthy();
    expect(screen.queryByText('Entre avec ton email et ton mot de passe.')).toBeNull();

    fireEvent.press(screen.getByLabelText('Afficher le mot de passe'));
    expect(screen.getByLabelText('Masquer le mot de passe')).toBeTruthy();
  });

  it('ouvre l’inscription depuis le lien Créer un compte', () => {
    const screen = renderWithProviders(<LoginScreen />);
    fireEvent.press(screen.getByTestId('link-Créer un compte'));
    const { __router } = require('expo-router') as { __router: { push: jest.Mock } };
    expect(__router.push).toHaveBeenCalledWith('/(auth)/register');
  });
});
