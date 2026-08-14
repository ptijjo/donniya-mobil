import { fireEvent, waitFor } from '@testing-library/react-native';

import { OnboardingScreen } from '@/features/onboarding/screens/OnboardingScreen';
import { API, http, jsonError, jsonOk, profile } from '@/test/msw/http';
import { server } from '@/test/msw/server';
import { renderWithProviders } from '@/test/render';

describe('OnboardingScreen', () => {
  it('exige la charte avant d’envoyer les intentions', async () => {
    let called = false;
    server.use(
      http.post(`${API}/users/me/onboarding`, () => {
        called = true;
        return jsonOk(profile);
      }),
    );

    const screen = renderWithProviders(<OnboardingScreen />);
    expect(screen.getByLabelText('Donniya')).toBeTruthy();
    fireEvent.press(screen.getByTestId('chip-Apprendre'));
    fireEvent.press(screen.getByTestId('button-Continuer'));

    await screen.findByText('Vous devez accepter la charte et la règle d\'or');
    expect(called).toBe(false);
  });

  it('envoie intentions et acceptCharter puis redirige', async () => {
    server.use(
      http.post(`${API}/users/me/onboarding`, async ({ request }) => {
        const body = (await request.json()) as { intentions: string[]; acceptCharter: boolean };
        expect(body.acceptCharter).toBe(true);
        expect(body.intentions).toContain('Apprendre');
        return jsonOk({ ...profile, onboardingCompleted: true, charterAccepted: true });
      }),
    );

    const screen = renderWithProviders(<OnboardingScreen />);
    fireEvent.press(screen.getByTestId('chip-Apprendre'));
    fireEvent.press(screen.getByTestId('button-J’accepte la charte et la règle d’or'));
    fireEvent.press(screen.getByTestId('button-Continuer'));

    await waitFor(() => {
      const { __router } = require('expo-router') as { __router: { replace: jest.Mock } };
      expect(__router.replace).toHaveBeenCalledWith('/(app)/(tabs)');
    });
  });

  it('affiche le 400 API si la charte est refusée côté serveur', async () => {
    server.use(
      http.post(`${API}/users/me/onboarding`, () =>
        jsonError(400, 'bad_request', "Vous devez accepter la charte et la règle d'or"),
      ),
    );

    const screen = renderWithProviders(<OnboardingScreen />);
    fireEvent.press(screen.getByTestId('chip-Apprendre'));
    fireEvent.press(screen.getByTestId('button-J’accepte la charte et la règle d’or'));
    fireEvent.press(screen.getByTestId('button-Continuer'));

    await screen.findByText("Vous devez accepter la charte et la règle d'or");
  });
});
