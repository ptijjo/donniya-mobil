import { StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useResendVerification } from '@/features/auth/hooks';
import { errorMessage } from '@/lib/error-message';
import { fonts, night, spacing } from '@/theme';
import { AppText } from '@/ui/AppText';
import { AuthShell } from '@/ui/AuthShell';
import { BrandMark } from '@/ui/BrandMark';
import { Button } from '@/ui/Button';
import { ErrorBanner } from '@/ui/ErrorBanner';
import { TextLink } from '@/ui/TextLink';

export function CheckEmailScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ email?: string }>();
  const email = typeof params.email === 'string' ? params.email : '';
  const resend = useResendVerification();

  return (
    <AuthShell
      showBack
      onBack={() => router.replace('/(auth)/login')}
      title="Consulte tes mails"
      titleStyle={styles.title}
      subtitle="Aucun accès tant que l'adresse n'est pas confirmée. Ensuite, reconnecte-toi."
      edges={['top', 'left', 'right']}
      footerStyle={[styles.footerSlot, { paddingBottom: Math.max(insets.bottom, 12) + 16 }]}
      footer={
        <View style={styles.footer}>
          <Button
            label="Renvoyer l'email"
            tone="night"
            loading={resend.isPending}
            disabled={!email}
            onPress={() => resend.mutate(email)}
            style={styles.cta}
          />
          <TextLink
            label="Retour à la connexion"
            onPress={() => router.replace('/(auth)/login')}
          />
        </View>
      }
    >
      <View style={styles.mark}>
        <BrandMark variant="emblemNight" size={160} />
      </View>

      <View style={styles.form}>
        {email ? <AppText style={styles.email}>{email}</AppText> : null}

        <ErrorBanner tone="night" message={resend.error ? errorMessage(resend.error) : ''} />

        {resend.isSuccess ? (
          <AppText style={styles.success}>{resend.data.message}</AppText>
        ) : null}
      </View>
    </AuthShell>
  );
}

const styles = StyleSheet.create({
  title: {
    textAlign: 'center',
    fontSize: 30,
    lineHeight: 38,
    fontFamily: fonts.serif,
    color: night.gold,
    alignSelf: 'center',
    width: '100%',
  },
  mark: {
    alignItems: 'center',
    marginBottom: spacing.md,
    paddingVertical: spacing.sm,
  },
  form: {
    flex: 1,
    justifyContent: 'center',
    paddingBottom: spacing.xl,
  },
  email: {
    color: night.ink,
    fontFamily: fonts.sans,
    fontSize: 16,
    marginBottom: spacing.md,
    textAlign: 'center',
  },
  success: {
    color: night.gold,
    fontFamily: fonts.sans,
    fontSize: 14,
    marginBottom: spacing.md,
    textAlign: 'center',
  },
  footerSlot: {
    paddingHorizontal: 24,
    paddingTop: spacing.md,
  },
  footer: {
    gap: spacing.sm,
  },
  cta: {
    minHeight: 56,
    height: 56,
    borderRadius: 16,
  },
});
