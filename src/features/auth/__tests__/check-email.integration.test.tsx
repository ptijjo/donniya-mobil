import { fireEvent, waitFor } from '@testing-library/react-native';

import { CheckEmailScreen } from '@/features/auth/screens/CheckEmailScreen';
import { API, http, jsonOk } from '@/test/msw/http';
import { server } from '@/test/msw/server';
import { renderWithProviders } from '@/test/render';

describe('CheckEmailScreen', () => {
  it('renvoie la vérif avec le message neutre API', async () => {
    (global as { __routeParams?: Record<string, string> }).__routeParams = {
      email: 'a@b.com',
    };

    server.use(
      http.post(`${API}/auth/resend-verification`, async ({ request }) => {
        const body = (await request.json()) as { email: string };
        expect(body.email).toBe('a@b.com');
        return jsonOk({ message: 'Si un compte existe, un email a été envoyé.' });
      }),
    );

    const screen = renderWithProviders(<CheckEmailScreen />);
    await waitFor(() => screen.getByText('a@b.com'));
    fireEvent.press(screen.getByTestId("button-Renvoyer l'email"));
    await screen.findByText('Si un compte existe, un email a été envoyé.');
  });
});
