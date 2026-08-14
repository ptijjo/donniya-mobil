import { Text, type TextProps, type TextStyle } from 'react-native';

import { colors, fonts } from '@/theme';

const variants = {
  body: { fontSize: 16, color: colors.ink, fontFamily: fonts.sans, lineHeight: 24 },
  display: {
    fontSize: 30,
    color: colors.ink,
    fontFamily: fonts.serif,
    marginBottom: 12,
    lineHeight: 36,
  },
  wordmark: {
    fontSize: 22,
    color: colors.ink,
    fontFamily: fonts.sansBold,
    letterSpacing: 4,
    textTransform: 'uppercase',
    marginBottom: 8,
  },
  title: {
    fontSize: 24,
    color: colors.ink,
    fontFamily: fonts.sansBold,
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 16,
    color: colors.muted,
    fontFamily: fonts.sans,
    marginBottom: 20,
    lineHeight: 24,
  },
  slogan: {
    fontSize: 22,
    fontFamily: fonts.serif,
    color: colors.gold,
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 30,
  },
  label: {
    fontSize: 14,
    fontFamily: fonts.sansMedium,
    color: colors.ink,
    marginBottom: 8,
  },
  caption: { fontSize: 14, color: colors.ink, fontFamily: fonts.sans },
  muted: { fontSize: 14, color: colors.muted, fontFamily: fonts.sans },
  danger: { fontSize: 14, color: colors.danger, fontFamily: fonts.sans },
  success: { fontSize: 14, color: colors.success, fontFamily: fonts.sans, marginBottom: 16 },
  link: { fontSize: 16, fontFamily: fonts.sansMedium, color: colors.gold },
  brand: { fontSize: 14, fontFamily: fonts.sansMedium, color: colors.gold },
  gold: { fontSize: 14, fontFamily: fonts.sansMedium, color: colors.gold },
  button: { fontSize: 16, fontFamily: fonts.sansSemi, color: colors.brandFg },
  buttonGhost: { fontSize: 16, fontFamily: fonts.sansSemi, color: colors.gold },
} as const satisfies Record<string, TextStyle>;

export type TextVariant = keyof typeof variants;

type AppTextProps = TextProps & {
  variant?: TextVariant;
};

export function AppText({ variant = 'body', style, ...props }: AppTextProps) {
  return <Text style={[variants[variant], style]} {...props} />;
}
