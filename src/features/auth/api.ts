import { z } from 'zod';

import { api } from '@/api/client';
import { clearSession, getRefreshToken } from '@/auth/session';
import { messageSchema, tokensSchema, type MessageResponse, type Tokens } from '@/features/auth/types';

export type { MessageResponse, Tokens };

export type LoginBody = {
  /** Email ou pseudo (contrat API `login` / alias `email`). */
  login: string;
  password: string;
};

export type RegisterBody = {
  email: string;
  username: string;
  password: string;
};

export type ResetPasswordBody = {
  token: string;
  newPassword: string;
};

const sessionSchema = z.object({
  id: z.string(),
  createdAt: z.string(),
  userAgent: z.string().optional(),
});

export type Session = z.infer<typeof sessionSchema>;

export async function register(body: RegisterBody): Promise<MessageResponse> {
  return api.post('/auth/register', body, messageSchema, { auth: false });
}

export async function login(body: LoginBody): Promise<Tokens> {
  return api.post('/auth/login', body, tokensSchema, { auth: false });
}

export async function logout(): Promise<void> {
  const refreshToken = await getRefreshToken();
  try {
    if (refreshToken) {
      await api.post('/auth/logout', { refreshToken }, messageSchema, { auth: false });
    }
  } catch {
    // 3. Purge locale obligatoire même si l'API échoue.
  } finally {
    await clearSession();
  }
}

export async function forgotPassword(email: string): Promise<MessageResponse> {
  return api.post('/auth/forgot-password', { email }, messageSchema, { auth: false });
}

export async function resendVerification(email: string): Promise<MessageResponse> {
  return api.post('/auth/resend-verification', { email }, messageSchema, { auth: false });
}

export async function resetPassword(body: ResetPasswordBody): Promise<MessageResponse> {
  return api.post('/auth/reset-password', body, messageSchema, { auth: false });
}

export async function listSessions() {
  return api.get('/auth/sessions', z.array(sessionSchema));
}

export async function revokeSession(id: string) {
  return api.del(`/auth/sessions/${id}`, messageSchema);
}
