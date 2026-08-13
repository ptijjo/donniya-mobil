import { send } from '@/api/http';
import { emitUnauthorized } from '@/api/unauthorized';
import { clearSession, getRefreshToken, saveSession } from '@/auth/session';
import { tokensSchema } from '@/features/auth/types';

let inFlight: Promise<boolean> | null = null;

async function doRefresh(): Promise<boolean> {
  const refreshToken = await getRefreshToken();
  if (!refreshToken) {
    await clearSession();
    emitUnauthorized();
    return false;
  }

  try {
    const tokens = await send('/auth/refresh', tokensSchema, {
      method: 'POST',
      body: { refreshToken },
      auth: false,
    });
    await saveSession(tokens);
    return true;
  } catch {
    await clearSession();
    emitUnauthorized();
    return false;
  }
}

/** Un seul POST /auth/refresh à la fois (file d'attente). */
export function refreshSession(): Promise<boolean> {
  if (!inFlight) {
    inFlight = doRefresh().finally(() => {
      inFlight = null;
    });
  }
  return inFlight;
}

export function resetRefreshLock(): void {
  inFlight = null;
}
