import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { INTENTIONS } from '@/features/onboarding/api';
import { useCompleteOnboarding } from '@/features/onboarding/hooks';
import { errorMessage } from '@/lib/error-message';
import { fonts, night, radius, spacing } from '@/theme';
import { AppText } from '@/ui/AppText';
import { AuthShell } from '@/ui/AuthShell';
import { BrandMark } from '@/ui/BrandMark';
import { Button } from '@/ui/Button';
import { Chip } from '@/ui/Chip';
import { ErrorBanner } from '@/ui/ErrorBanner';

export function OnboardingScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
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
    <AuthShell
      title="Avant d’entrer"
      titleStyle={styles.title}
      subtitle="La communauté avant le réseau. Une seule règle, identique pour tout le monde."
      edges={['top', 'left', 'right']}
      footerStyle={[styles.footerSlot, { paddingBottom: Math.max(insets.bottom, 12) + 16 }]}
      footer={
        <Button
          label="Continuer"
          tone="night"
          loading={complete.isPending}
          onPress={submit}
          style={styles.cta}
        />
      }
    >
      <View style={styles.mark}>
        <BrandMark variant="emblemNight" size={120} />
      </View>

      <View style={styles.charter}>
        <AppText style={styles.charterTitle}>Règle d'or</AppText>
        <AppText style={styles.charterBody}>
          Tes idées peuvent être contestées. Ta personne doit être respectée.
        </AppText>
      </View>

      <ErrorBanner
        tone="night"
        message={localError || (complete.error ? errorMessage(complete.error) : '')}
      />

      <AppText style={styles.label}>Tu viens pour…</AppText>
      <View style={styles.chips}>
        {INTENTIONS.map((intention) => (
          <Chip
            key={intention}
            tone="night"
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
  },
  charter: {
    marginBottom: spacing.xl,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: night.line,
    backgroundColor: night.card,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  charterTitle: {
    color: night.gold,
    fontFamily: fonts.sansSemi,
    fontSize: 14,
  },
  charterBody: {
    color: night.ink,
    fontFamily: fonts.sans,
    fontSize: 16,
    lineHeight: 24,
  },
  label: {
    color: night.ink,
    fontFamily: fonts.sansMedium,
    fontSize: 14,
    marginBottom: spacing.sm,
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
    marginBottom: spacing.md,
  },
  box: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: night.gold,
  },
  boxOn: {
    backgroundColor: night.gold,
  },
  checkLabel: {
    flex: 1,
    color: night.ink,
    fontFamily: fonts.sans,
    fontSize: 16,
  },
  footerSlot: {
    paddingHorizontal: 24,
    paddingTop: spacing.md,
  },
  cta: {
    minHeight: 56,
    height: 56,
    borderRadius: 16,
  },
});
