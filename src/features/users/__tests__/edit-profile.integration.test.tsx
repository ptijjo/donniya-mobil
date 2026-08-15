import { fireEvent, waitFor } from '@testing-library/react-native';
import * as ImagePicker from 'expo-image-picker';

import { EditProfileScreen } from '@/features/users/screens/EditProfileScreen';
import { API, http, jsonOk, profile } from '@/test/msw/http';
import { server } from '@/test/msw/server';
import { renderWithProviders } from '@/test/render';

describe('EditProfileScreen', () => {
  it('enregistre un PATCH /users/me', async () => {
    server.use(
      http.get(`${API}/users/me`, () => jsonOk(profile)),
      http.patch(`${API}/users/me`, async ({ request }) => {
        const body = (await request.json()) as { username: string; bio: string };
        expect(body.username).toBe('alice');
        expect(body.bio).toBe('Nouvelle bio');
        return jsonOk({ ...profile, bio: body.bio });
      }),
    );

    const screen = renderWithProviders(<EditProfileScreen />);
    await screen.findByDisplayValue('alice');
    fireEvent.changeText(screen.getByTestId('input-Bio'), 'Nouvelle bio');
    fireEvent.press(screen.getByTestId('button-Enregistrer'));

    await waitFor(() => {
      const { __router } = require('expo-router') as { __router: { back: jest.Mock } };
      expect(__router.back).toHaveBeenCalled();
    });
  });

  it('uploade une nouvelle photo de profil', async () => {
    const ImageManipulator = require('expo-image-manipulator') as {
      manipulateAsync: jest.Mock;
    };
    server.use(
      http.get(`${API}/users/me`, () => jsonOk(profile)),
      http.post(`${API}/users/me/avatar`, async ({ request }) => {
        const body = await request.formData();
        expect(body.get('avatar')).toBeTruthy();
        return jsonOk({
          ...profile,
          avatarUrl: 'https://cdn.example.com/avatars/alice.webp?v=1',
        });
      }),
    );

    const screen = renderWithProviders(<EditProfileScreen />);
    await screen.findByDisplayValue('alice');
    fireEvent.press(screen.getByTestId('button-Changer-photo'));

    await waitFor(() => {
      expect(ImagePicker.launchImageLibraryAsync).toHaveBeenCalled();
      expect(ImageManipulator.manipulateAsync).toHaveBeenCalled();
    });
    await waitFor(() => {
      expect(screen.getByTestId('button-Changer-photo')).toBeTruthy();
    });
  });
});
