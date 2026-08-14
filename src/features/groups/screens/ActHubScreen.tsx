import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

import { colors, radius, spacing, tapMin } from '@/theme';
import { AppText } from '@/ui/AppText';
import { DiamondRule } from '@/ui/DiamondRule';
import { Screen } from '@/ui/Screen';

export function ActHubScreen() {
  const router = useRouter();

  return (
    <Screen
      showBrand
      title="Débats"
      titleVariant="wordmark"
      subtitle="Se rassembler, collaborer, construire — après avoir appris et discuté."
    >
      <DiamondRule />
      <View style={styles.stack}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Groupes"
          onPress={() => router.push('/(app)/groups')}
          style={styles.card}
          testID="hub-groups"
        >
          <Ionicons name="people-outline" size={28} color={colors.act} />
          <View style={styles.copy}>
            <AppText variant="label" style={styles.cardTitle}>
              Groupes
            </AppText>
            <AppText variant="muted">
              Cercles pour apprendre, débattre, transmettre ou se rassembler.
            </AppText>
          </View>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Projets"
          onPress={() => router.push('/(app)/projects')}
          style={styles.card}
          testID="hub-projects"
        >
          <Ionicons name="construct-outline" size={28} color={colors.act} />
          <View style={styles.copy}>
            <AppText variant="label" style={styles.cardTitle}>
              Projets
            </AppText>
            <AppText variant="muted">
              Initiatives concrètes rattachées à un groupe.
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
  },
  card: {
    minHeight: tapMin,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.card,
    borderColor: colors.gold,
    borderWidth: 1,
    borderRadius: radius.xl,
    padding: spacing.lg,
  },
  copy: {
    flex: 1,
    gap: spacing.xs,
  },
  cardTitle: {
    marginBottom: 0,
    fontSize: 18,
  },
});
