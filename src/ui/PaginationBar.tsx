import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { colors, radius, spacing, tapMin } from '@/theme';
import { AppText } from '@/ui/AppText';

type PaginationBarProps = {
  page: number;
  totalPages: number;
  isLoading?: boolean;
  onPrevious: () => void;
  onNext: () => void;
};

export function PaginationBar({
  page,
  totalPages,
  isLoading = false,
  onPrevious,
  onNext,
}: PaginationBarProps) {
  if (totalPages <= 1) {
    return null;
  }

  const hasPrevious = page > 1;
  const hasNext = page < totalPages;

  return (
    <View style={styles.bar}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Page précédente"
        disabled={!hasPrevious || isLoading}
        onPress={onPrevious}
        style={[styles.btn, (!hasPrevious || isLoading) && styles.disabled]}
        testID="pagination-previous"
      >
        <Ionicons name="chevron-back" size={18} color={colors.ink} />
        <AppText variant="caption">Précédent</AppText>
      </Pressable>

      <AppText variant="label" style={styles.label} testID="pagination-label">
        {page} / {totalPages}
      </AppText>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Page suivante"
        disabled={!hasNext || isLoading}
        onPress={onNext}
        style={[styles.btn, (!hasNext || isLoading) && styles.disabled]}
        testID="pagination-next"
      >
        <AppText variant="caption">Suivant</AppText>
        <Ionicons name="chevron-forward" size={18} color={colors.ink} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
  btn: {
    minHeight: tapMin,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.xl,
    backgroundColor: colors.card,
  },
  disabled: {
    opacity: 0.35,
  },
  label: {
    color: colors.brand,
  },
});
