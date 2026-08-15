import { Pressable, StyleSheet } from 'react-native';

import { colors, fonts, night, tapMin } from '@/theme';
import { AppText } from '@/ui/AppText';

type ChipProps = {
  label: string;
  selected?: boolean;
  onPress: () => void;
  tone?: 'day' | 'night';
  testID?: string;
};

export function Chip({ label, selected = false, onPress, tone = 'day', testID }: ChipProps) {
  const nightTone = tone === 'night';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={label}
      onPress={onPress}
      testID={testID ?? `chip-${label}`}
      style={[
        styles.chip,
        nightTone ? styles.chipNight : null,
        selected && (nightTone ? styles.selectedNight : styles.selected),
      ]}
    >
      <AppText
        style={
          selected
            ? nightTone
              ? styles.labelSelectedNight
              : undefined
            : nightTone
              ? styles.labelNight
              : undefined
        }
        variant={selected ? 'button' : 'caption'}
      >
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    minHeight: tapMin,
    paddingHorizontal: 12,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.gold,
    backgroundColor: 'transparent',
    justifyContent: 'center',
  },
  chipNight: {
    borderColor: night.gold,
  },
  selected: {
    backgroundColor: colors.brand,
    borderColor: colors.brand,
  },
  selectedNight: {
    backgroundColor: night.gold,
    borderColor: night.gold,
  },
  labelNight: {
    color: night.ink,
    fontFamily: fonts.sans,
  },
  labelSelectedNight: {
    color: night.goldFg,
    fontFamily: fonts.sansSemi,
  },
});
