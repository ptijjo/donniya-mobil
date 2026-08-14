import { Image, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { spacing } from '@/theme';
import { AuthShell } from '@/ui/AuthShell';
import { Button } from '@/ui/Button';

export function WelcomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <AuthShell scroll={false} contentStyle={styles.shell} edges={['top', 'left', 'right']}>
      <View style={styles.page}>
        <View style={styles.hero}>
          <Image
            source={require('../../../../assets/logo/acceuil-night.png')}
            accessibilityLabel="Donniya. Apprendre, débattre, transmettre."
            resizeMode="contain"
            style={styles.lockup}
          />
        </View>

        <View
          style={[
            styles.actions,
            { paddingBottom: Math.max(insets.bottom, 12) + 72 },
          ]}
        >
          <Button
            label="Créer un compte"
            tone="night"
            onPress={() => router.push('/(auth)/register')}
            style={styles.button}
          />
          <Button
            label="Se connecter"
            variant="ghost"
            tone="night"
            onPress={() => router.push('/(auth)/login')}
            style={styles.button}
          />
        </View>
      </View>
    </AuthShell>
  );
}

const styles = StyleSheet.create({
  shell: {
    paddingHorizontal: 32,
    paddingTop: spacing.lg,
    paddingBottom: 0,
  },
  page: {
    flex: 1,
    justifyContent: 'space-between',
  },
  hero: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 280,
  },
  lockup: {
    width: '100%',
    maxWidth: 360,
    height: 360,
  },
  actions: {
    gap: spacing.md,
    paddingTop: spacing.md,
    paddingHorizontal: 28,
    alignSelf: 'center',
    width: '100%',
    maxWidth: 340,
  },
  button: {
    minHeight: 56,
    height: 56,
    borderRadius: 16,
  },
});
