import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useResetPassword } from '@/features/auth/hooks';
import { errorMessage } from '@/lib/error-message';
import { validateStrongPassword } from '@/lib/password';
import { fonts, night, spacing } from '@/theme';
import { AppText } from '@/ui/AppText';
import { AuthShell } from '@/ui/AuthShell';
import { BrandMark } from '@/ui/BrandMark';
import { Button } from '@/ui/Button';
import { ErrorBanner } from '@/ui/ErrorBanner';
import { PasswordField } from '@/ui/PasswordField';
import { TextField } from '@/ui/TextField';
import { TextLink } from '@/ui/TextLink';

export function ResetPasswordScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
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
    <AuthShell
      showBack
      onBack={() => router.replace('/(auth)/login')}
      title="Nouveau mot de passe"
      titleStyle={styles.title}
      subtitle="Colle le jeton reçu par email, puis choisis un mot de passe fort."
      edges={['top', 'left', 'right']}
      footerStyle={[styles.footerSlot, { paddingBottom: Math.max(insets.bottom, 12) + 16 }]}
      footer={
        <View style={styles.footer}>
          <Button
            label="Mettre à jour"
            tone="night"
            loading={reset.isPending}
            onPress={submit}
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
        <BrandMark variant="emblemNight" size={140} />
      </View>

      <View style={styles.form}>
        <ErrorBanner
          tone="night"
          message={localError || (reset.error ? errorMessage(reset.error) : '')}
        />

        {reset.isSuccess ? (
          <AppText style={styles.success}>{reset.data.message}</AppText>
        ) : null}

        <TextField
          tone="night"
          label="Jeton"
          value={token}
          onChangeText={setToken}
          autoCapitalize="none"
          placeholder="Jeton reçu par email"
        />
        <PasswordField
          tone="night"
          label="Nouveau mot de passe"
          value={password}
          onChangeText={setPassword}
          placeholder="Soleil2024!"
          autoComplete="new-password"
        />
      </View>
    </AuthShell>
  );
}

const styles = StyleSheet.create({
  title: {
    textAlign: 'center',
    fontSize: 28,
    lineHeight: 36,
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
