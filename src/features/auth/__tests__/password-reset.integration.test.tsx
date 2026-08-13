import { fireEvent, waitFor } from '@testing-library/react-native';

import { ForgotPasswordScreen } from '@/features/auth/screens/ForgotPasswordScreen';
import { ResetPasswordScreen } from '@/features/auth/screens/ResetPasswordScreen';
import { API, http, jsonOk } from '@/test/msw/http';
import { server } from '@/test/msw/server';
import { renderWithProviders } from '@/test/render';

describe('mot de passe oublié / reset', () => {
  it('forgot-password affiche le message neutre API', async () => {
    server.use(
      http.post(`${API}/auth/forgot-password`, async ({ request }) => {
        const body = (await request.json()) as { email: string };
        expect(body.email).toBe('a@b.com');
        return jsonOk({ message: 'Si un compte existe, un email a été envoyé.' });
      }),
    );

    const screen = renderWithProviders(<ForgotPasswordScreen />);
    fireEvent.changeText(screen.getByTestId('input-Email'), 'a@b.com');
    fireEvent.press(screen.getByTestId('button-Envoyer le lien'));

    await screen.findByText('Si un compte existe, un email a été envoyé.');
  });

  it('reset-password envoie token + newPassword', async () => {
    server.use(
      http.post(`${API}/auth/reset-password`, async ({ request }) => {
        const body = (await request.json()) as { token: string; newPassword: string };
        expect(body).toEqual({ token: 'tok-1', newPassword: 'Abcdefg1!' });
        return jsonOk({ message: 'Mot de passe mis à jour' });
      }),
    );

    const screen = renderWithProviders(<ResetPasswordScreen />);
    fireEvent.changeText(screen.getByTestId('input-Jeton'), 'tok-1');
    fireEvent.changeText(screen.getByTestId('input-Nouveau mot de passe'), 'Abcdefg1!');
    fireEvent.press(screen.getByTestId('button-Mettre à jour'));

    await waitFor(() => {
      const { __router } = require('expo-router') as { __router: { replace: jest.Mock } };
      expect(__router.replace).toHaveBeenCalledWith('/(auth)/login');
    });
  });
});
