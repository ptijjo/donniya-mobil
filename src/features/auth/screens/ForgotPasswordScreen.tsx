import { useState } from 'react';
import { useRouter } from 'expo-router';

import { useForgotPassword } from '@/features/auth/hooks';
import { errorMessage } from '@/lib/error-message';
import { AppText } from '@/ui/AppText';
import { Button } from '@/ui/Button';
import { ErrorBanner } from '@/ui/ErrorBanner';
import { Screen } from '@/ui/Screen';
import { TextField } from '@/ui/TextField';
import { TextLink } from '@/ui/TextLink';

export function ForgotPasswordScreen() {
  const router = useRouter();
  const forgot = useForgotPassword();
  const [email, setEmail] = useState('');

  return (
    <Screen
      showBack
      title="Mot de passe oublié"
      subtitle="Si un compte existe, un email sera envoyé."
    >
      <ErrorBanner message={forgot.error ? errorMessage(forgot.error) : ''} />

      {forgot.isSuccess ? (
        <AppText variant="success">{forgot.data.message}</AppText>
      ) : null}

      <TextField
        label="Email"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
        autoComplete="email"
      />

      <Button
        label="Envoyer le lien"
        loading={forgot.isPending}
        onPress={() => forgot.mutate(email.trim().toLowerCase())}
      />
      <TextLink label="Retour à la connexion" onPress={() => router.push('/(auth)/login')} />
    </Screen>
  );
}
