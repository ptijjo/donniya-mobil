import { useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';

import { useResetPassword } from '@/features/auth/hooks';
import { errorMessage } from '@/lib/error-message';
import { validateStrongPassword } from '@/lib/password';
import { AppText } from '@/ui/AppText';
import { Button } from '@/ui/Button';
import { ErrorBanner } from '@/ui/ErrorBanner';
import { PasswordField } from '@/ui/PasswordField';
import { Screen } from '@/ui/Screen';
import { TextField } from '@/ui/TextField';
import { TextLink } from '@/ui/TextLink';

export function ResetPasswordScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ token?: string }>();
  const reset = useResetPassword();
  const [token, setToken] = useState(typeof params.token === 'string' ? params.token : '');
  const [password, setPassword] = useState('');
  const [localError, setLocalError] = useState('');

  function submit() {
    setLocalError('');
    const pwdError = validateStrongPassword(password);
    if (pwdError) {
      setLocalError(pwdError);
      return;
    }
    if (!token.trim()) {
      setLocalError('Jeton requis');
      return;
    }

    reset.mutate(
      { token: token.trim(), newPassword: password },
      {
        onSuccess: () => {
          router.replace('/(auth)/login');
        },
      },
    );
  }

  return (
    <Screen
      showBack
      onBack={() => router.replace('/(auth)/login')}
      title="Nouveau mot de passe"
      subtitle="Colle le jeton reçu par email, puis choisis un mot de passe fort."
    >
      <ErrorBanner message={localError || (reset.error ? errorMessage(reset.error) : '')} />

      {reset.isSuccess ? (
        <AppText variant="success">{reset.data.message}</AppText>
      ) : null}

      <TextField
        label="Jeton"
        value={token}
        onChangeText={setToken}
        autoCapitalize="none"
      />
      <PasswordField
        label="Nouveau mot de passe"
        value={password}
        onChangeText={setPassword}
        autoComplete="new-password"
      />

      <Button label="Mettre à jour" loading={reset.isPending} onPress={submit} />
      <TextLink label="Retour à la connexion" onPress={() => router.replace('/(auth)/login')} />
    </Screen>
  );
}
