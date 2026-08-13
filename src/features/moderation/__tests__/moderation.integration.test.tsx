import { fireEvent, waitFor } from '@testing-library/react-native';

import { ModerationScreen } from '@/features/moderation/screens/ModerationScreen';
import { ReportScreen } from '@/features/moderation/screens/ReportScreen';
import { API, http, jsonOk, post } from '@/test/msw/http';
import { server } from '@/test/msw/server';
import { renderWithProviders } from '@/test/render';

const report = {
  id: 'clreport01example0000000001',
  reporterId: 'cluser01example0000000000001',
  targetType: 'post',
  targetId: post.id,
  reason: 'attaque personnelle',
  status: 'open',
  createdAt: '2026-08-13T17:00:00Z',
};

describe('signalements et modération', () => {
  it('envoie POST /reports', async () => {
    (global as { __routeParams?: Record<string, string> }).__routeParams = {
      targetType: 'post',
      targetId: post.id,
    };
    server.use(
      http.post(`${API}/reports`, async ({ request }) => {
        const body = (await request.json()) as { targetType: string; reason: string };
        expect(body.targetType).toBe('post');
        expect(body.reason).toBe('attaque personnelle');
        return jsonOk(report, 201);
      }),
    );

    const screen = renderWithProviders(<ReportScreen />);
    fireEvent.changeText(screen.getByTestId('input-Raison'), 'attaque personnelle');
    fireEvent.press(screen.getByTestId('button-Envoyer le signalement'));

    await waitFor(() => {
      const { __router } = require('expo-router') as { __router: { back: jest.Mock } };
      expect(__router.back).toHaveBeenCalled();
    });
    delete (global as { __routeParams?: Record<string, string> }).__routeParams;
  });

  it('liste les reports ouverts et applique hide', async () => {
    let hidden = false;
    server.use(
      http.get(`${API}/moderation/reports`, () => jsonOk([report])),
      http.patch(`${API}/moderation/reports/${report.id}`, async ({ request }) => {
        const body = (await request.json()) as { action: string };
        expect(body.action).toBe('hide');
        hidden = true;
        return jsonOk({ ...report, status: 'resolved' });
      }),
    );

    const screen = renderWithProviders(<ModerationScreen />);
    await screen.findByText(/attaque personnelle/);
    fireEvent.press(screen.getByTestId('button-Masquer'));
    await waitFor(() => {
      expect(hidden).toBe(true);
    });
  });
});
