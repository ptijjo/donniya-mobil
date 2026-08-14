import { fireEvent } from '@testing-library/react-native';

import { WelcomeScreen } from '@/features/auth/screens/WelcomeScreen';
import { renderWithProviders } from '@/test/render';

describe('WelcomeScreen', () => {
  it('propose créer un compte et se connecter', () => {
    const screen = renderWithProviders(<WelcomeScreen />);
    expect(
      screen.getByLabelText('Donniya. Apprendre, débattre, transmettre.'),
    ).toBeTruthy();
    expect(screen.getByTestId('button-Créer un compte')).toBeTruthy();
    expect(screen.getByTestId('button-Se connecter')).toBeTruthy();
  });

  it('ouvre la connexion', () => {
    const screen = renderWithProviders(<WelcomeScreen />);
    fireEvent.press(screen.getByTestId('button-Se connecter'));
    const { __router } = require('expo-router') as { __router: { push: jest.Mock } };
    expect(__router.push).toHaveBeenCalledWith('/(auth)/login');
  });

  it('ouvre l’inscription', () => {
    const screen = renderWithProviders(<WelcomeScreen />);
    fireEvent.press(screen.getByTestId('button-Créer un compte'));
    const { __router } = require('expo-router') as { __router: { push: jest.Mock } };
    expect(__router.push).toHaveBeenCalledWith('/(auth)/register');
  });
});
