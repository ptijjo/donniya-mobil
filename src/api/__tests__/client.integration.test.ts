import { ApiError } from '@/api/errors';
import { resetRefreshLock } from '@/api/refresh';
import { getAccessToken, saveSession } from '@/auth/session';
import { listSessions, login, logout, register } from '@/features/auth/api';
import { messageSchema } from '@/features/auth/types';
import { API, http, jsonError, jsonOk, tokens } from '@/test/msw/http';
import { server } from '@/test/msw/server';

describe('client API — contrat donniya-api', () => {
  beforeEach(() => {
    resetRefreshLock();
  });

  it('login lit data.accessToken / refreshToken / sessionId', async () => {
    server.use(
      http.post(`${API}/auth/login`, async ({ request }) => {
        const body = (await request.json()) as { login: string; password: string };
        expect(body).toEqual({ login: 'a@b.com', password: 'Abcdefg1!' });
        return jsonOk(tokens);
      }),
    );

    await expect(login({ login: 'a@b.com', password: 'Abcdefg1!' })).resolves.toEqual(tokens);
  });

  it('register 201 ne contient pas de tokens', async () => {
    server.use(
      http.post(`${API}/auth/register`, async () =>
        jsonOk(
          { message: 'Inscription réussie. Consultez votre boîte mail pour confirmer votre adresse.' },
          201,
        ),
      ),
    );

    const res = await register({
      email: 'a@b.com',
      username: 'alice',
      password: 'Abcdefg1!',
    });
    expect(res.message).toMatch(/boîte mail/i);
    expect(res).not.toHaveProperty('accessToken');
  });

  it('propage error.code email_not_verified', async () => {
    server.use(
      http.post(`${API}/auth/login`, () =>
        jsonError(403, 'email_not_verified', 'Consultez votre boîte mail pour confirmer votre adresse.'),
      ),
    );

    await expect(login({ login: 'a@b.com', password: 'Abcdefg1!' })).rejects.toMatchObject({
      status: 403,
      code: 'email_not_verified',
    });
  });

  it('propage banned, suspended et registration_expired', async () => {
    server.use(
      http.post(`${API}/auth/login`, () => jsonError(403, 'banned', 'Ce compte est banni.')),
    );
    await expect(login({ login: 'a@b.com', password: 'x' })).rejects.toMatchObject({
      code: 'banned',
    });

    server.use(
      http.post(`${API}/auth/login`, () =>
        jsonError(403, 'suspended', 'Ce compte est temporairement suspendu'),
      ),
    );
    await expect(login({ login: 'a@b.com', password: 'x' })).rejects.toMatchObject({
      code: 'suspended',
    });

    server.use(
      http.post(`${API}/auth/login`, () =>
        jsonError(403, 'registration_expired', 'Inscription expirée. Veuillez vous réinscrire.'),
      ),
    );
    await expect(login({ login: 'a@b.com', password: 'x' })).rejects.toMatchObject({
      code: 'registration_expired',
    });
  });

  it('401 → un seul refresh puis retry', async () => {
    await saveSession({
      accessToken: 'expired',
      refreshToken: 'refresh-token-1',
      sessionId: 'sess-old',
    });

    let refreshCalls = 0;
    server.use(
      http.get(`${API}/auth/sessions`, ({ request }) => {
        const auth = request.headers.get('Authorization');
        if (auth === 'Bearer access-token-2') {
          return jsonOk([{ id: 'sess-2', createdAt: '2026-01-01T00:00:00Z' }]);
        }
        return jsonError(401, 'unauthorized', 'Token invalide ou expiré');
      }),
      http.post(`${API}/auth/refresh`, async ({ request }) => {
        refreshCalls += 1;
        const body = (await request.json()) as { refreshToken: string };
        expect(body.refreshToken).toBe('refresh-token-1');
        expect(request.headers.get('Authorization')).toBeNull();
        return jsonOk({
          accessToken: 'access-token-2',
          refreshToken: 'refresh-token-2',
          sessionId: 'sess-2',
        });
      }),
    );

    const [a, b] = await Promise.all([listSessions(), listSessions()]);
    expect(refreshCalls).toBe(1);
    expect(a[0].id).toBe('sess-2');
    expect(b[0].id).toBe('sess-2');
    await expect(getAccessToken()).resolves.toBe('access-token-2');
  });

  it('refresh KO purge la session', async () => {
    await saveSession(tokens);
    server.use(
      http.get(`${API}/auth/sessions`, () =>
        jsonError(401, 'unauthorized', 'Token invalide ou expiré'),
      ),
      http.post(`${API}/auth/refresh`, () =>
        jsonError(401, 'unauthorized', 'Token invalide ou expiré'),
      ),
    );

    await expect(listSessions()).rejects.toBeInstanceOf(ApiError);
    await expect(getAccessToken()).resolves.toBeNull();
  });

  it('logout appelle POST JSON refreshToken et vide SecureStore même si l’API échoue', async () => {
    await saveSession(tokens);
    server.use(
      http.post(`${API}/auth/logout`, async ({ request }) => {
        const body = (await request.json()) as { refreshToken: string };
        expect(body.refreshToken).toBe(tokens.refreshToken);
        return jsonError(500, 'internal', 'Une erreur interne est survenue');
      }),
    );

    await logout();
    await expect(getAccessToken()).resolves.toBeNull();
  });

  it('parse envelope error.message pour l’UI', async () => {
    server.use(
      http.post(`${API}/auth/register`, () => jsonError(409, 'conflict', 'email déjà utilisé')),
    );

    try {
      await register({ email: 'a@b.com', username: 'alice', password: 'Abcdefg1!' });
      throw new Error('aurait dû échouer');
    } catch (error) {
      expect(error).toBeInstanceOf(ApiError);
      expect((error as ApiError).message).toBe('email déjà utilisé');
      expect((error as ApiError).code).toBe('conflict');
    }
  });

  it('messageSchema accepte { message }', () => {
    expect(messageSchema.parse({ message: 'ok' }).message).toBe('ok');
  });
});
