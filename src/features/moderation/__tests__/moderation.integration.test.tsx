import { fireEvent, waitFor } from '@testing-library/react-native';

import { ModerationScreen } from '@/features/moderation/screens/ModerationScreen';
import { ReportScreen } from '@/features/moderation/screens/ReportScreen';
import { API, http, jsonOk, post, profile } from '@/test/msw/http';
import { server } from '@/test/msw/server';
import { renderWithProviders } from '@/test/render';

const report = {
  id: 'clreport01example0000000001',
  reporterId: 'cluser01example0000000000001',
  targetType: 'post',
  targetId: post.id,
  reason: 'HARASSMENT',
  status: 'open',
  createdAt: '2026-08-13T17:00:00Z',
};

const userReport = {
  ...report,
  id: 'clreport02example0000000002',
  targetType: 'user',
  targetId: 'cluser02example0000000000002',
  reason: 'SPAM',
};

describe('signalements et modération', () => {
  it('envoie POST /reports avec un motif normalisé', async () => {
    (global as { __routeParams?: Record<string, string> }).__routeParams = {
      targetType: 'post',
      targetId: post.id,
    };
    server.use(
      http.post(`${API}/reports`, async ({ request }) => {
        const body = (await request.json()) as { targetType: string; reason: string; details?: string };
        expect(body.targetType).toBe('post');
        expect(body.reason).toBe('HARASSMENT');
        expect(body.details).toBe('Insultes répétées');
        return jsonOk(report, 201);
      }),
    );

    const screen = renderWithProviders(<ReportScreen />);
    fireEvent.press(screen.getByTestId('chip-Harcèlement'));
    fireEvent.changeText(screen.getByTestId('input-Détails'), 'Insultes répétées');
    fireEvent.press(screen.getByTestId('button-Envoyer le signalement'));

    await waitFor(() => {
      const { __router } = require('expo-router') as { __router: { back: jest.Mock } };
      expect(__router.back).toHaveBeenCalled();
    });
    delete (global as { __routeParams?: Record<string, string> }).__routeParams;
  });

  it('redirige un USER hors de la file modération', async () => {
    server.use(
      http.get(`${API}/users/me`, () => jsonOk(profile)),
      http.get(`${API}/moderation/reports`, () => jsonOk([report])),
    );

    renderWithProviders(<ModerationScreen />);
    await waitFor(() => {
      const { __router } = require('expo-router') as {
        __router: { replace: jest.Mock };
      };
      expect(__router.replace).toHaveBeenCalledWith('/(app)/(tabs)/profile');
    });
  });

  it('liste les reports ouverts et applique hide', async () => {
    let hidden = false;
    server.use(
      http.get(`${API}/users/me`, () =>
        jsonOk({ ...profile, role: 'MODERATOR' as const }),
      ),
      http.get(`${API}/moderation/reports`, () => jsonOk([report])),
      http.patch(`${API}/moderation/reports/${report.id}`, async ({ request }) => {
        const body = (await request.json()) as { action: string };
        expect(body.action).toBe('hide');
        hidden = true;
        return jsonOk({ ...report, status: 'resolved' });
      }),
    );

    const screen = renderWithProviders(<ModerationScreen />);
    await screen.findByText(/Harcèlement/);
    fireEvent.press(screen.getByTestId('button-Masquer'));
    await waitFor(() => {
      expect(hidden).toBe(true);
    });
  });

  it('applique approve pour republier un contenu', async () => {
    let approved = false;
    server.use(
      http.get(`${API}/users/me`, () =>
        jsonOk({ ...profile, role: 'MODERATOR' as const }),
      ),
      http.get(`${API}/moderation/reports`, () => jsonOk([report])),
      http.patch(`${API}/moderation/reports/${report.id}`, async ({ request }) => {
        const body = (await request.json()) as { action: string };
        expect(body.action).toBe('approve');
        approved = true;
        return jsonOk({ ...report, status: 'rejected' });
      }),
    );

    const screen = renderWithProviders(<ModerationScreen />);
    await screen.findByText(/Harcèlement/);
    fireEvent.press(screen.getByTestId('button-Approuver'));
    await waitFor(() => {
      expect(approved).toBe(true);
    });
  });

  it('permet une sanction warning sur un signalement utilisateur', async () => {
    let sanctioned = false;
    server.use(
      http.get(`${API}/users/me`, () => jsonOk({ ...profile, role: 'ADMIN' as const })),
      http.get(`${API}/moderation/reports`, () => jsonOk([userReport])),
      http.post(`${API}/moderation/sanctions`, async ({ request }) => {
        const body = (await request.json()) as { userId: string; type: string; reason: string };
        expect(body.userId).toBe(userReport.targetId);
        expect(body.type).toBe('warning');
        expect(body.reason).toBe('SPAM');
        sanctioned = true;
        return jsonOk(
          {
            id: 'clsanction01example000000001',
            userId: body.userId,
            moderatorId: 'clmod01example0000000000001',
            type: body.type,
            reason: body.reason,
            createdAt: '2026-08-15T12:00:00Z',
          },
          201,
        );
      }),
    );

    const screen = renderWithProviders(<ModerationScreen />);
    await screen.findByText(/Spam/);
    fireEvent.press(screen.getByTestId('button-Avertir'));
    await waitFor(() => {
      expect(sanctioned).toBe(true);
    });
  });
});
