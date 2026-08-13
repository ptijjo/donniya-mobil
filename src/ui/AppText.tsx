import { Text, type TextProps, type TextStyle } from 'react-native';

import { colors } from '@/theme';

const variants = {
  body: { fontSize: 16, color: colors.ink },
  title: { fontSize: 24, fontWeight: '700', color: colors.ink, marginBottom: 12 },
  subtitle: { fontSize: 16, color: colors.muted, marginBottom: 20 },
  slogan: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.brand,
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 30,
  },
  label: { fontSize: 14, fontWeight: '500', color: colors.ink, marginBottom: 8 },
  caption: { fontSize: 14, color: colors.ink },
  muted: { fontSize: 14, color: colors.muted },
  danger: { fontSize: 14, color: colors.danger },
  success: { fontSize: 14, color: colors.success, marginBottom: 16 },
  link: { fontSize: 16, fontWeight: '500', color: colors.brand },
  brand: { fontSize: 14, fontWeight: '500', color: colors.brand },
  button: { fontSize: 16, fontWeight: '600', color: colors.brandFg },
  buttonGhost: { fontSize: 16, fontWeight: '600', color: colors.brand },
} as const satisfies Record<string, TextStyle>;

export type TextVariant = keyof typeof variants;

type AppTextProps = TextProps & {
  variant?: TextVariant;
};

export function AppText({ variant = 'body', style, ...props }: AppTextProps) {
  return <Text style={[variants[variant], style]} {...props} />;
}
