import * as SecureStore from 'expo-secure-store';

const OPTIONS = { keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK };

const KEYS = {
  accessToken: 'accessToken',
  refreshToken: 'refreshToken',
  sessionId: 'sessionId',
} as const;

export type StoredSession = {
  accessToken: string;
  refreshToken: string;
  sessionId: string;
};

export async function saveSession(session: StoredSession): Promise<void> {
  await Promise.all([
    SecureStore.setItemAsync(KEYS.accessToken, session.accessToken, OPTIONS),
    SecureStore.setItemAsync(KEYS.refreshToken, session.refreshToken, OPTIONS),
    SecureStore.setItemAsync(KEYS.sessionId, session.sessionId, OPTIONS),
  ]);
}

export async function getAccessToken(): Promise<string | null> {
  return SecureStore.getItemAsync(KEYS.accessToken);
}

export async function getRefreshToken(): Promise<string | null> {
  return SecureStore.getItemAsync(KEYS.refreshToken);
}

export async function getSessionId(): Promise<string | null> {
  return SecureStore.getItemAsync(KEYS.sessionId);
}

export async function clearSession(): Promise<void> {
  await Promise.all([
    SecureStore.deleteItemAsync(KEYS.accessToken),
    SecureStore.deleteItemAsync(KEYS.refreshToken),
    SecureStore.deleteItemAsync(KEYS.sessionId),
  ]);
}
