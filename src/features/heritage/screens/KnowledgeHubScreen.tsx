import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

import { colors, radius, spacing, tapMin } from '@/theme';
import { AppText } from '@/ui/AppText';
import { Screen } from '@/ui/Screen';

export function KnowledgeHubScreen() {
  const router = useRouter();

  return (
    <Screen
      title="Savoir"
      subtitle="Curiosité, connaissance, transmission — avant la polémique."
    >
      <View style={styles.stack}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Héros et figures"
          onPress={() => router.push('/(app)/heritage')}
          style={styles.card}
          testID="hub-heritage"
        >
          <Ionicons name="people-outline" size={28} color={colors.brand} />
          <View style={styles.copy}>
            <AppText variant="subtitle">Héros</AppText>
            <AppText variant="muted">
              Figures, résistances et savoirs afrodescendants.
            </AppText>
          </View>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Bibliothèque"
          onPress={() => router.push('/(app)/library')}
          style={styles.card}
          testID="hub-library"
        >
          <Ionicons name="library-outline" size={28} color={colors.brand} />
          <View style={styles.copy}>
            <AppText variant="subtitle">Bibliothèque</AppText>
            <AppText variant="muted">
              Livres pour apprendre, débattre et transmettre.
            </AppText>
          </View>
        </Pressable>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  stack: {
    gap: spacing.md,
    marginTop: spacing.md,
  },
  card: {
    minHeight: tapMin,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.card,
    borderColor: colors.line,
    borderWidth: 1,
    borderRadius: radius.xl,
    padding: spacing.lg,
  },
  copy: {
    flex: 1,
    gap: spacing.xs,
  },
});
