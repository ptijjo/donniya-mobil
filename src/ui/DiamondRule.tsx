import { StyleSheet, View } from 'react-native';

import { colors, spacing } from '@/theme';

/** Filet or avec anneau — même langage que l’emblème. */
export function DiamondRule() {
  return (
    <View accessibilityElementsHidden style={styles.row}>
      <View style={styles.line} />
      <View style={styles.ring} />
      <View style={styles.line} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginBottom: spacing.xl,
  },
  line: {
    flex: 1,
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.gold,
    opacity: 0.55,
  },
  ring: {
    width: 10,
    height: 10,
    borderRadius: 5,
    borderWidth: 1.5,
    borderColor: colors.gold,
    opacity: 0.85,
  },
});
