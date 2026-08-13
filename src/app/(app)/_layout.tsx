import { Redirect, Stack, useSegments } from 'expo-router';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { useAuth } from '@/auth/AuthProvider';
import { useMe } from '@/features/users/hooks';
import { colors } from '@/theme';

export default function AppLayout() {
  const { status } = useAuth();
  const me = useMe({ enabled: status === 'authenticated' });
  const segments = useSegments();

  if (status === 'loading') {
    return null;
  }

  if (status === 'unauthenticated') {
    return <Redirect href="/(auth)/login" />;
  }

  if (me.isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.brand} />
      </View>
    );
  }

  const onboarded = me.data?.onboardingCompleted === true;
  const onOnboarding = segments.includes('onboarding');

  if (!onboarded && !onOnboarding) {
    return <Redirect href="/(app)/onboarding" />;
  }

  if (onboarded && onOnboarding) {
    return <Redirect href="/(app)/(tabs)" />;
  }

  return <Stack screenOptions={{ headerShown: false }} />;
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
});
