import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useForgotPassword } from '@/features/auth/hooks';
import { errorMessage } from '@/lib/error-message';
import { fonts, night, spacing } from '@/theme';
import { AppText } from '@/ui/AppText';
import { AuthShell } from '@/ui/AuthShell';
import { BrandMark } from '@/ui/BrandMark';
import { Button } from '@/ui/Button';
import { ErrorBanner } from '@/ui/ErrorBanner';
import { TextField } from '@/ui/TextField';
import { TextLink } from '@/ui/TextLink';

export function ForgotPasswordScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const forgot = useForgotPassword();
  const [email, setEmail] = useState('');

  return (
    <AuthShell
      title="Mot de passe oublié"
      titleStyle={styles.title}
      subtitle="Si un compte existe, un email sera envoyé."
      edges={['top', 'left', 'right']}
      footerStyle={[styles.footerSlot, { paddingBottom: Math.max(insets.bottom, 12) + 16 }]}
      footer={
        <View style={styles.footer}>
          <Button
            label="Envoyer le lien"
            tone="night"
            loading={forgot.isPending}
            onPress={() => forgot.mutate(email.trim().toLowerCase())}
            style={styles.cta}
          />
          <TextLink
            label="Retour à la connexion"
            onPress={() => router.push('/(auth)/login')}
          />
        </View>
      }
    >
      <View style={styles.mark}>
        <BrandMark variant="emblemNight" size={160} />
      </View>

      <View style={styles.form}>
        <ErrorBanner tone="night" message={forgot.error ? errorMessage(forgot.error) : ''} />

        {forgot.isSuccess ? (
          <AppText style={styles.success}>{forgot.data.message}</AppText>
        ) : null}

        <TextField
          tone="night"
          label="Email"
          value={email}
          onChangeText={setEmail}
          placeholder="amina@email.com"
          autoCapitalize="none"
          keyboardType="email-address"
          autoComplete="email"
        />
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
  success: {
    color: night.gold,
    fontFamily: fonts.sans,
    fontSize: 14,
    marginBottom: spacing.md,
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
