import { useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';

import { useLogin } from '@/features/auth/hooks';
import { errorCode, errorMessage } from '@/lib/error-message';
import { spacing } from '@/theme';
import { AppText } from '@/ui/AppText';
import { Button } from '@/ui/Button';
import { ErrorBanner } from '@/ui/ErrorBanner';
import { PasswordField } from '@/ui/PasswordField';
import { Screen } from '@/ui/Screen';
import { TextField } from '@/ui/TextField';
import { TextLink } from '@/ui/TextLink';

export function LoginScreen() {
  const router = useRouter();
  const login = useLogin();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const code = errorCode(login.error);
  const banner =
    code === 'email_not_verified'
      ? 'Consultez votre boîte mail pour confirmer votre adresse.'
      : login.error
        ? errorMessage(login.error)
        : '';

  function submit() {
    login.mutate({
      email: email.trim().toLowerCase(),
      password,
    });
  }

  return (
    <Screen
      header={
        <>
          <Image
            source={require('../../../../assets/logo/acceuil.png')}
            accessibilityLabel="Donniya. Apprendre, débattre, transmettre."
            resizeMode="contain"
            style={styles.logo}
          />
          <AppText accessibilityRole="header" variant="slogan">
            Derrière la porte, une communauté.
          </AppText>
        </>
      }
    >
      <ErrorBanner message={banner} />

      <TextField
        label="Email"
        value={email}
        onChangeText={setEmail}
        placeholder="amina@email.com"
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
        textContentType="emailAddress"
      />
      <PasswordField
        label="Mot de passe"
        value={password}
        onChangeText={setPassword}
        placeholder="Soleil2024!"
        autoComplete="password"
      />

      <View style={styles.actions}>
        <Button label="Connexion" loading={login.isPending} onPress={submit} />
        <Button
          label="Créer un compte"
          variant="ghost"
          onPress={() => router.push('/(auth)/register')}
        />
      </View>

      {code === 'email_not_verified' ? (
        <TextLink
          label="Renvoyer l'email de confirmation"
          onPress={() =>
            router.push({
              pathname: '/(auth)/check-email',
              params: { email: email.trim().toLowerCase() },
            })
          }
        />
      ) : null}

      <TextLink
        label="Mot de passe oublié"
        onPress={() => router.push('/(auth)/forgot-password')}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  logo: {
    width: '100%',
    height: 240,
    alignSelf: 'center',
    marginBottom: spacing.sm,
  },
  actions: {
    gap: spacing.md,
    marginBottom: spacing.sm,
  },
});
