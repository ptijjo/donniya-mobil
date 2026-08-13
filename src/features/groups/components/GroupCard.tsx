import { Pressable, StyleSheet, View } from 'react-native';

import type { Group } from '@/features/groups/api';
import { colors, radius, spacing, tapMin } from '@/theme';
import { AppText } from '@/ui/AppText';

type GroupCardProps = {
  group: Group;
  onPress: () => void;
};

export function GroupCard({ group, onPress }: GroupCardProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Groupe ${group.name}`}
      onPress={onPress}
      style={styles.card}
      testID={`group-${group.id}`}
    >
      <View style={styles.top}>
        <AppText variant="label" style={styles.name}>
          {group.name}
        </AppText>
        <AppText variant="muted">
          {group.memberCount} membre{group.memberCount === 1 ? '' : 's'}
        </AppText>
      </View>
      {group.description ? (
        <AppText variant="muted" numberOfLines={3}>
          {group.description}
        </AppText>
      ) : null}
      {group.isMember ? <AppText variant="brand">Tu es membre</AppText> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    minHeight: tapMin,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.xl,
    padding: spacing.lg,
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  top: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    gap: spacing.md,
  },
  name: {
    marginBottom: 0,
    flexShrink: 1,
    fontWeight: '700',
  },
});
