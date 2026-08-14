import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useLogin } from '@/features/auth/hooks';
import { errorCode, errorMessage } from '@/lib/error-message';
import { fonts, night, spacing } from '@/theme';
import { AuthShell } from '@/ui/AuthShell';
import { BrandMark } from '@/ui/BrandMark';
import { Button } from '@/ui/Button';
import { ErrorBanner } from '@/ui/ErrorBanner';
import { PasswordField } from '@/ui/PasswordField';
import { TextField } from '@/ui/TextField';
import { TextLink } from '@/ui/TextLink';

export function LoginScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const login = useLogin();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');

  const code = errorCode(login.error);
  const banner =
    code === 'email_not_verified'
      ? 'Consultez votre boîte mail pour confirmer votre adresse.'
      : login.error
        ? errorMessage(login.error)
        : '';

  const trimmed = identifier.trim();

  function submit() {
    login.mutate({
      login: trimmed.includes('@') ? trimmed.toLowerCase() : trimmed,
      password,
    });
  }

  return (
    <AuthShell
      title="Connexion"
      titleStyle={styles.title}
      edges={['top', 'left', 'right']}
      footerStyle={[styles.footerSlot, { paddingBottom: Math.max(insets.bottom, 12) + 16 }]}
      footer={
        <View style={styles.footer}>
          <Button
            label="Connexion"
            tone="night"
            loading={login.isPending}
            onPress={submit}
            style={styles.cta}
          />
          {code === 'email_not_verified' ? (
            <TextLink
              label="Renvoyer l'email de confirmation"
              onPress={() =>
                router.push({
                  pathname: '/(auth)/check-email',
                  params: { email: trimmed.toLowerCase() },
                })
              }
            />
          ) : null}
          <TextLink
            label="Mot de passe oublié"
            onPress={() => router.push('/(auth)/forgot-password')}
          />
          <TextLink
            label="Créer un compte"
            onPress={() => router.push('/(auth)/register')}
          />
        </View>
      }
    >
      <View style={styles.mark}>
        <BrandMark variant="emblemNight" size={210} />
      </View>

      <View style={styles.form}>
        <ErrorBanner tone="night" message={banner} />

        <TextField
          tone="night"
          label="Email/Pseudo"
          value={identifier}
          onChangeText={setIdentifier}
          placeholder="amina ou amina@email.com"
          autoCapitalize="none"
          autoComplete="username"
          keyboardType="default"
          textContentType="username"
        />
        <PasswordField
          tone="night"
          label="Mot de passe"
          value={password}
          onChangeText={setPassword}
          placeholder="Soleil2024!"
          autoComplete="password"
        />
      </View>
    </AuthShell>
  );
}

const styles = StyleSheet.create({
  title: {
    textAlign: 'center',
    fontSize: 34,
    lineHeight: 42,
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
