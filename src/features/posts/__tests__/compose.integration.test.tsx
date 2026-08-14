import { fireEvent, waitFor } from '@testing-library/react-native';
import * as ImagePicker from 'expo-image-picker';

import { ComposeScreen } from '@/features/posts/screens/ComposeScreen';
import { API, category, categoryAxis, http, jsonOk, post } from '@/test/msw/http';
import { server } from '@/test/msw/server';
import { renderWithProviders } from '@/test/render';

const categoriesPayload = [categoryAxis, category];

describe('ComposeScreen', () => {
  it('crée une publication via POST /posts', async () => {
    server.use(
      http.get(`${API}/categories`, () => jsonOk(categoriesPayload)),
      http.post(`${API}/posts`, async ({ request }) => {
        const body = (await request.json()) as { categoryId: string; body: string };
        expect(body.categoryId).toBe('royaumes-empires');
        expect(body.body).toBe('Un récit.');
        return jsonOk({ ...post, body: body.body }, 201);
      }),
    );

    const screen = renderWithProviders(<ComposeScreen />);
    await screen.findByText('Créer une publication');
    expect(
      screen.getByPlaceholderText('Quel est ton point de vue, ta question ou ton idée ?'),
    ).toBeTruthy();
    expect(screen.getByTestId('compose-mode-video')).toBeTruthy();
    expect(screen.getByTestId('compose-mode-sondage')).toBeTruthy();
    expect(screen.getByLabelText('Anonyme')).toBeTruthy();

    fireEvent.press(screen.getByTestId('compose-choose-subject'));
    await screen.findByTestId(`chip-${categoryAxis.name}`);
    fireEvent.press(screen.getByTestId(`chip-${categoryAxis.name}`));
    await screen.findByTestId(`chip-${category.name}`);
    fireEvent.press(screen.getByTestId(`chip-${category.name}`));
    fireEvent.changeText(screen.getByTestId('input-compose-body'), 'Un récit.');
    fireEvent.press(screen.getByTestId('button-Publier'));

    await waitFor(() => {
      const { __router } = require('expo-router') as { __router: { back: jest.Mock } };
      expect(__router.back).toHaveBeenCalled();
    });
  });

  it('attache une image puis uploade en WebP via POST /posts/:id/image', async () => {
    let uploaded = false;
    server.use(
      http.get(`${API}/categories`, () => jsonOk(categoriesPayload)),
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
    fireEvent.press(screen.getByTestId('compose-choose-subject'));
    await screen.findByTestId(`chip-${categoryAxis.name}`);
    fireEvent.press(screen.getByTestId(`chip-${categoryAxis.name}`));
    await screen.findByTestId(`chip-${category.name}`);
    fireEvent.press(screen.getByTestId(`chip-${category.name}`));
    fireEvent.changeText(screen.getByTestId('input-compose-body'), 'Avec media');
    fireEvent.press(screen.getByTestId('compose-mode-image'));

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
