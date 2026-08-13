import { fireEvent, waitFor } from '@testing-library/react-native';
import * as ImagePicker from 'expo-image-picker';

import { ComposeScreen } from '@/features/posts/screens/ComposeScreen';
import { API, category, http, jsonOk, post } from '@/test/msw/http';
import { server } from '@/test/msw/server';
import { renderWithProviders } from '@/test/render';

describe('ComposeScreen', () => {
  it('crée une publication via POST /posts', async () => {
    server.use(
      http.get(`${API}/categories`, () => jsonOk([category])),
      http.post(`${API}/posts`, async ({ request }) => {
        const body = (await request.json()) as { categoryId: string; body: string };
        expect(body.categoryId).toBe('histoire');
        expect(body.body).toBe('Un récit.');
        return jsonOk({ ...post, body: body.body }, 201);
      }),
    );

    const screen = renderWithProviders(<ComposeScreen />);
    await screen.findByTestId('chip-Histoire');
    fireEvent.press(screen.getByTestId('chip-Histoire'));
    fireEvent.changeText(screen.getByTestId('input-Texte'), 'Un récit.');
    fireEvent.press(screen.getByTestId('button-Publier'));

    await waitFor(() => {
      const { __router } = require('expo-router') as { __router: { back: jest.Mock } };
      expect(__router.back).toHaveBeenCalled();
    });
  });

  it('attache une image puis uploade en WebP via POST /posts/:id/image', async () => {
    let uploaded = false;
    server.use(
      http.get(`${API}/categories`, () => jsonOk([category])),
      http.post(`${API}/posts`, async () => jsonOk(post, 201)),
      http.post(`${API}/posts/${post.id}/image`, async ({ request }) => {
        const body = await request.formData();
        expect(body.get('image')).toBeTruthy();
        uploaded = true;
        return jsonOk({
          ...post,
          imageUrl: `https://cdn.example.com/posts/${post.id}.webp`,
        });
      }),
    );

    const screen = renderWithProviders(<ComposeScreen />);
    await screen.findByTestId('chip-Histoire');
    fireEvent.press(screen.getByTestId('chip-Histoire'));
    fireEvent.changeText(screen.getByTestId('input-Texte'), 'Avec media');
    fireEvent.press(screen.getByTestId('button-Ajouter-une-photo'));

    await waitFor(() => {
      expect(ImagePicker.launchImageLibraryAsync).toHaveBeenCalled();
    });
    await screen.findByTestId('compose-image-preview');

    fireEvent.press(screen.getByTestId('button-Publier'));

    await waitFor(() => {
      expect(uploaded).toBe(true);
      const { __router } = require('expo-router') as { __router: { back: jest.Mock } };
      expect(__router.back).toHaveBeenCalled();
    });
  });
});
