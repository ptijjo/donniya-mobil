import { useMutation } from '@tanstack/react-query';

import { useAuth } from '@/auth/AuthProvider';
import * as authApi from '@/features/auth/api';

export function useLogin() {
  const { signIn } = useAuth();

  return useMutation({
    mutationFn: async (body: authApi.LoginBody) => {
      // 1. POST /auth/login (email ou pseudo + mot de passe).
      const tokens = await authApi.login(body);
      // 2. Persister access / refresh / sessionId (SecureStore).
      await signIn(tokens);
      return tokens;
    },
  });
}

export function useRegister() {
  return useMutation({
    mutationFn: authApi.register,
  });
}

export function useForgotPassword() {
  return useMutation({
    mutationFn: (email: string) => authApi.forgotPassword(email),
  });
}

export function useResendVerification() {
  return useMutation({
    mutationFn: (email: string) => authApi.resendVerification(email),
  });
}

export function useResetPassword() {
  return useMutation({
    mutationFn: authApi.resetPassword,
  });
}

export function useLogout() {
  const { signOut } = useAuth();
  return useMutation({
    mutationFn: signOut,
  });
}
