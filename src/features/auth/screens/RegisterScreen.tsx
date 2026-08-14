import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useRegister } from '@/features/auth/hooks';
import { errorMessage } from '@/lib/error-message';
import { validateStrongPassword } from '@/lib/password';
import { fonts, night, radius, spacing } from '@/theme';
import { AppText } from '@/ui/AppText';
import { AuthShell } from '@/ui/AuthShell';
import { BrandMark } from '@/ui/BrandMark';
import { Button } from '@/ui/Button';
import { ErrorBanner } from '@/ui/ErrorBanner';
import { PasswordField } from '@/ui/PasswordField';
import { TextField } from '@/ui/TextField';
import { TextLink } from '@/ui/TextLink';

type Step = 1 | 2;

export function RegisterScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const register = useRegister();
  const [step, setStep] = useState<Step>(1);
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [localError, setLocalError] = useState('');

  function goNext() {
    setLocalError('');
    const trimmedUser = username.trim();
    if (!email.trim()) {
      setLocalError('Indique ton email');
      return;
    }
    if (trimmedUser.length < 3 || trimmedUser.length > 64) {
      setLocalError('Pseudo : entre 3 et 64 caractères');
      return;
    }
    setStep(2);
  }

  function submit() {
    setLocalError('');
    const pwdError = validateStrongPassword(password);
    if (pwdError) {
      setLocalError(pwdError);
      return;
    }

    register.mutate(
      {
        email: email.trim().toLowerCase(),
        username: username.trim(),
        password,
      },
      {
        onSuccess: () => {
          router.replace({
            pathname: '/(auth)/check-email',
            params: { email: email.trim().toLowerCase() },
          });
        },
      },
    );
  }

  return (
    <AuthShell
      title="Inscription"
      subtitle={step === 1 ? 'Étape 1-2' : 'Étape 2-2'}
      edges={['top', 'left', 'right']}
      footerStyle={[styles.footerSlot, { paddingBottom: Math.max(insets.bottom, 12) + 16 }]}
      footer={
        <View style={styles.footer}>
          {step === 1 ? (
            <Button label="Suivant" tone="night" onPress={goNext} style={styles.cta} />
          ) : (
            <Button
              label="S'inscrire"
              tone="night"
              loading={register.isPending}
              onPress={submit}
              style={styles.cta}
            />
          )}
          <TextLink
            label="Déjà un compte ? Connexion"
            onPress={() => router.push('/(auth)/login')}
          />
        </View>
      }
    >
      <View style={styles.mark}>
        <BrandMark variant="emblemNight" size={176} />
      </View>

      <View style={styles.dots} accessibilityLabel={`Étape ${step} sur 2`}>
        <View style={[styles.dot, step === 1 && styles.dotActive]} />
        <View style={[styles.dot, step === 2 && styles.dotActive]} />
      </View>

      <View style={styles.form}>
        <ErrorBanner
          tone="night"
          message={localError || (register.error ? errorMessage(register.error) : '')}
        />

        {step === 1 ? (
          <>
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
            <TextField
              tone="night"
              label="Pseudo"
              value={username}
              onChangeText={setUsername}
              placeholder="amina"
              autoCapitalize="none"
              autoComplete="username"
            />
          </>
        ) : (
          <>
            <View style={styles.charter}>
              <AppText style={styles.charterTitle}>Règle d'or</AppText>
              <AppText style={styles.charterBody}>
                Tes idées peuvent être contestées. Ta personne doit être respectée.
              </AppText>
            </View>
            <PasswordField
              tone="night"
              label="Mot de passe"
              value={password}
              onChangeText={setPassword}
              placeholder="Soleil2024!"
              autoComplete="new-password"
            />
          </>
        )}
      </View>
    </AuthShell>
  );
}

const styles = StyleSheet.create({
  mark: {
    alignItems: 'center',
    marginBottom: spacing.sm,
    paddingVertical: spacing.sm,
  },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  form: {
    flex: 1,
    justifyContent: 'center',
    paddingBottom: spacing.xl,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: night.line,
  },
  dotActive: {
    backgroundColor: night.gold,
  },
  charter: {
    marginBottom: spacing.lg,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: night.line,
    backgroundColor: night.card,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    gap: spacing.xs,
  },
  charterTitle: {
    color: night.gold,
    fontFamily: fonts.sansSemi,
    fontSize: 14,
  },
  charterBody: {
    color: night.muted,
    fontFamily: fonts.sans,
    fontSize: 14,
    lineHeight: 20,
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
