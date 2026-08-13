import { useLocalSearchParams, useRouter } from 'expo-router';
import { StyleSheet } from 'react-native';

import { useResendVerification } from '@/features/auth/hooks';
import { errorMessage } from '@/lib/error-message';
import { AppText } from '@/ui/AppText';
import { Button } from '@/ui/Button';
import { ErrorBanner } from '@/ui/ErrorBanner';
import { Screen } from '@/ui/Screen';
import { TextLink } from '@/ui/TextLink';

export function CheckEmailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ email?: string }>();
  const email = typeof params.email === 'string' ? params.email : '';
  const resend = useResendVerification();

  return (
    <Screen
      showBack
      onBack={() => router.replace('/(auth)/login')}
      title="Consulte tes mails"
      subtitle="Aucun accès tant que l'adresse n'est pas confirmée. Ensuite, reconnecte-toi (pas de connexion automatique)."
    >
      {email ? (
        <AppText style={styles.email}>{email}</AppText>
      ) : null}

      <ErrorBanner message={resend.error ? errorMessage(resend.error) : ''} />

      {resend.isSuccess ? (
        <AppText variant="success">{resend.data.message}</AppText>
      ) : null}

      <Button
        label="Renvoyer l'email"
        loading={resend.isPending}
        disabled={!email}
        onPress={() => resend.mutate(email)}
      />
      <TextLink label="Retour à la connexion" onPress={() => router.replace('/(auth)/login')} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  email: {
    marginBottom: 16,
  },
});

