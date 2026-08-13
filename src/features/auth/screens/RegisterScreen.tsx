import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';

import { useRegister } from '@/features/auth/hooks';
import { errorMessage } from '@/lib/error-message';
import { validateStrongPassword } from '@/lib/password';
import { colors, radius } from '@/theme';
import { AppText } from '@/ui/AppText';
import { Button } from '@/ui/Button';
import { ErrorBanner } from '@/ui/ErrorBanner';
import { PasswordField } from '@/ui/PasswordField';
import { Screen } from '@/ui/Screen';
import { TextField } from '@/ui/TextField';
import { TextLink } from '@/ui/TextLink';

export function RegisterScreen() {
  const router = useRouter();
  const register = useRegister();
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [localError, setLocalError] = useState('');

  function submit() {
    setLocalError('');
    const trimmedUser = username.trim();
    if (trimmedUser.length < 3 || trimmedUser.length > 64) {
      setLocalError('Pseudo : entre 3 et 64 caractères');
      return;
    }
    const pwdError = validateStrongPassword(password);
    if (pwdError) {
      setLocalError(pwdError);
      return;
    }

    register.mutate(
      {
        email: email.trim().toLowerCase(),
        username: trimmedUser,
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
    <Screen title="Inscription" subtitle="Gratuite, pour tout le monde." showBack>
      <View style={styles.charter}>
        <AppText variant="label" style={styles.charterTitle}>
          Règle d'or
        </AppText>
        <AppText variant="muted">
          Tes idées peuvent être contestées. Ta personne doit être respectée.
        </AppText>
      </View>

      <ErrorBanner message={localError || (register.error ? errorMessage(register.error) : '')} />

      <TextField
        label="Email"
        value={email}
        onChangeText={setEmail}
        placeholder="amina@email.com"
        autoCapitalize="none"
        keyboardType="email-address"
        autoComplete="email"
      />
      <TextField
        label="Pseudo"
        value={username}
        onChangeText={setUsername}
        autoCapitalize="none"
        autoComplete="username"
      />
      <PasswordField
        label="Mot de passe"
        value={password}
        onChangeText={setPassword}
        placeholder="Soleil2024!"
        autoComplete="new-password"
      />

      <Button label="S'inscrire" loading={register.isPending} onPress={submit} />
      <TextLink label="Déjà un compte ? Connexion" onPress={() => router.push('/(auth)/login')} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  charter: {
    marginBottom: 24,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.card,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  charterTitle: {
    marginBottom: 4,
    fontWeight: '600',
  },
});

