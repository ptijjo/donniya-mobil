import { clearSession, getAccessToken, getRefreshToken, saveSession } from '@/auth/session';

describe('session SecureStore', () => {
  it('persiste et purge access, refresh et sessionId', async () => {
    await saveSession({
      accessToken: 'a',
      refreshToken: 'r',
      sessionId: 's',
    });
    await expect(getAccessToken()).resolves.toBe('a');
    await expect(getRefreshToken()).resolves.toBe('r');

    await clearSession();
    await expect(getAccessToken()).resolves.toBeNull();
    await expect(getRefreshToken()).resolves.toBeNull();
  });
});
