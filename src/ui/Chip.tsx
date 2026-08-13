import { Pressable, StyleSheet } from 'react-native';

import { colors, tapMin } from '@/theme';
import { AppText } from '@/ui/AppText';

type ChipProps = {
  label: string;
  selected?: boolean;
  onPress: () => void;
};

export function Chip({ label, selected = false, onPress }: ChipProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={label}
      onPress={onPress}
      testID={`chip-${label}`}
      style={[styles.chip, selected && styles.selected]}
    >
      <AppText variant={selected ? 'button' : 'caption'}>{label}</AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    minHeight: tapMin,
    paddingHorizontal: 12,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: 'transparent',
    justifyContent: 'center',
  },
  selected: {
    backgroundColor: colors.brand,
    borderColor: colors.brand,
  },
});
