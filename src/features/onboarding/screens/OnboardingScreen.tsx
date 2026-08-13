import { Pressable, StyleSheet, View } from 'react-native';
import { useState } from 'react';
import { useRouter } from 'expo-router';

import { INTENTIONS } from '@/features/onboarding/api';
import { useCompleteOnboarding } from '@/features/onboarding/hooks';
import { errorMessage } from '@/lib/error-message';
import { colors, radius, spacing } from '@/theme';
import { AppText } from '@/ui/AppText';
import { Button } from '@/ui/Button';
import { Chip } from '@/ui/Chip';
import { ErrorBanner } from '@/ui/ErrorBanner';
import { Screen } from '@/ui/Screen';

export function OnboardingScreen() {
  const router = useRouter();
  const complete = useCompleteOnboarding();
  const [accepted, setAccepted] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);
  const [localError, setLocalError] = useState('');

  function toggle(intention: string) {
    setSelected((current) =>
      current.includes(intention)
        ? current.filter((item) => item !== intention)
        : [...current, intention],
    );
  }

  function submit() {
    setLocalError('');
    if (!accepted) {
      setLocalError('Vous devez accepter la charte et la règle d\'or');
      return;
    }
    if (selected.length < 1) {
      setLocalError('Choisis au moins une intention');
      return;
    }
    complete.mutate(
      { intentions: selected, acceptCharter: true },
      {
        onSuccess: () => {
          router.replace('/(app)/(tabs)');
        },
      },
    );
  }

  return (
    <Screen
      title="Avant d’entrer"
      subtitle="La communauté avant le réseau. Une seule règle, identique pour tout le monde."
    >
      <View style={styles.charter}>
        <AppText variant="label">Règle d'or</AppText>
        <AppText>
          Tes idées peuvent être contestées. Ta personne doit être respectée.
        </AppText>
      </View>

      <ErrorBanner message={localError || (complete.error ? errorMessage(complete.error) : '')} />

      <AppText variant="label">Tu viens pour…</AppText>
      <View style={styles.chips}>
        {INTENTIONS.map((intention) => (
          <Chip
            key={intention}
            label={intention}
            selected={selected.includes(intention)}
            onPress={() => toggle(intention)}
          />
        ))}
      </View>

      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{ checked: accepted }}
        accessibilityLabel="J’accepte la charte et la règle d’or"
        testID="button-J’accepte la charte et la règle d’or"
        onPress={() => setAccepted((value) => !value)}
        style={styles.check}
      >
        <View style={[styles.box, accepted && styles.boxOn]} />
        <AppText style={styles.checkLabel}>J’accepte la charte et la règle d’or</AppText>
      </Pressable>

      <Button label="Continuer" loading={complete.isPending} onPress={submit} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  charter: {
    marginBottom: spacing.xl,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.card,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.xl,
  },
  check: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: 44,
    marginBottom: spacing.xl,
  },
  box: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: colors.brand,
  },
  boxOn: {
    backgroundColor: colors.brand,
  },
  checkLabel: {
    flex: 1,
  },
});
