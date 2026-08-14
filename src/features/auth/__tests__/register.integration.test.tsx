import { fireEvent, waitFor } from '@testing-library/react-native';

import { getAccessToken } from '@/auth/session';
import { RegisterScreen } from '@/features/auth/screens/RegisterScreen';
import { API, http, jsonError, jsonOk } from '@/test/msw/http';
import { server } from '@/test/msw/server';
import { renderWithProviders } from '@/test/render';

function fillRegister(
  screen: ReturnType<typeof renderWithProviders>,
  password = 'Abcdefg1!',
) {
  fireEvent.changeText(screen.getByTestId('input-Email'), 'a@b.com');
  fireEvent.changeText(screen.getByTestId('input-Pseudo'), 'alice');
  fireEvent.press(screen.getByTestId('button-Suivant'));
  fireEvent.changeText(screen.getByTestId('input-Mot de passe'), password);
  fireEvent.press(screen.getByTestId("button-S'inscrire"));
}

describe('RegisterScreen', () => {
  it('affiche au plus deux champs à la première étape', () => {
    const screen = renderWithProviders(<RegisterScreen />);
    expect(screen.getByTestId('input-Email')).toBeTruthy();
    expect(screen.getByTestId('input-Pseudo')).toBeTruthy();
    expect(screen.queryByTestId('input-Mot de passe')).toBeNull();
    expect(screen.getByTestId('button-Suivant')).toBeTruthy();
  });

  it('bloque un mot de passe faible sans appeler l’API', async () => {
    let called = false;
    server.use(
      http.post(`${API}/auth/register`, () => {
        called = true;
        return jsonOk({ message: 'nope' }, 201);
      }),
    );

    const screen = renderWithProviders(<RegisterScreen />);
    fillRegister(screen, 'abcdefgh');

    await screen.findByText(
      'le mot de passe doit contenir une majuscule, une minuscule, un chiffre et un symbole',
    );
    expect(called).toBe(false);
    await expect(getAccessToken()).resolves.toBeNull();
  });

  it('après 201 redirige vers check-email sans stocker de token', async () => {
    server.use(
      http.post(`${API}/auth/register`, async ({ request }) => {
        const body = (await request.json()) as {
          email: string;
          username: string;
          password: string;
        };
        expect(body).toEqual({
          email: 'a@b.com',
          username: 'alice',
          password: 'Abcdefg1!',
        });
        return jsonOk(
          { message: 'Inscription réussie. Consultez votre boîte mail pour confirmer votre adresse.' },
          201,
        );
      }),
    );

    const screen = renderWithProviders(<RegisterScreen />);
    fillRegister(screen);

    await waitFor(() => {
      const { __router } = require('expo-router') as {
        __router: { replace: jest.Mock };
      };
      expect(__router.replace).toHaveBeenCalledWith({
        pathname: '/(auth)/check-email',
        params: { email: 'a@b.com' },
      });
    });
    await expect(getAccessToken()).resolves.toBeNull();
  });

  it('affiche le conflit email déjà utilisé', async () => {
    server.use(
      http.post(`${API}/auth/register`, () => jsonError(409, 'conflict', 'email déjà utilisé')),
    );

    const screen = renderWithProviders(<RegisterScreen />);
    fillRegister(screen);

    await screen.findByText('email déjà utilisé');
  });
});
