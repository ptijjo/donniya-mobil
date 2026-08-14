import { ActivityIndicator, Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';

import { colors, fonts, night, radius, tapMin } from '@/theme';
import { AppText } from '@/ui/AppText';

type ButtonProps = {
  label: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  variant?: 'primary' | 'ghost';
  /** `night` = boutons de l’auth sombre (texte clair sur ghost). */
  tone?: 'day' | 'night';
  /** Hauteur un peu plus basse (toujours ≥ 44). */
  compact?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function Button({
  label,
  onPress,
  loading = false,
  disabled = false,
  variant = 'primary',
  tone = 'day',
  compact = false,
  style,
}: ButtonProps) {
  const inactive = disabled || loading;
  const nightTone = tone === 'night';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: inactive, busy: loading }}
      disabled={inactive}
      onPress={onPress}
      testID={`button-${label}`}
      style={[
        styles.base,
        compact && styles.compact,
        variant === 'primary'
          ? nightTone
            ? styles.primaryNight
            : styles.primary
          : nightTone
            ? styles.ghostNight
            : styles.ghost,
        inactive && styles.inactive,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator
          color={
            variant === 'primary'
              ? nightTone
                ? night.goldFg
                : colors.brandFg
              : nightTone
                ? night.ink
                : colors.brand
          }
        />
      ) : (
        <AppText
          style={
            variant === 'primary'
              ? nightTone
                ? styles.labelPrimaryNight
                : undefined
              : nightTone
                ? styles.labelGhostNight
                : undefined
          }
          variant={variant === 'primary' ? 'button' : 'buttonGhost'}
        >
          {label}
        </AppText>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: tapMin,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.xl,
    paddingHorizontal: 16,
  },
  compact: {
    minHeight: tapMin,
    height: tapMin,
    borderRadius: 12,
    paddingVertical: 0,
  },
  primary: {
    backgroundColor: colors.brand,
  },
  primaryNight: {
    backgroundColor: night.gold,
  },
  ghost: {
    backgroundColor: 'transparent',
    borderWidth: 1.5,
    borderColor: colors.brand,
  },
  ghostNight: {
    backgroundColor: 'transparent',
    borderWidth: 1.5,
    borderColor: night.gold,
  },
  labelPrimaryNight: {
    color: night.goldFg,
    fontFamily: fonts.sansSemi,
    fontSize: 16,
  },
  labelGhostNight: {
    color: night.ink,
    fontFamily: fonts.sansSemi,
    fontSize: 16,
  },
  inactive: {
    opacity: 0.5,
  },
});
