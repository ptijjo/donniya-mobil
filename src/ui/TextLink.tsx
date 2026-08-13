import { Pressable, StyleSheet } from 'react-native';

import { tapMin } from '@/theme';
import { AppText } from '@/ui/AppText';

type TextLinkProps = {
  label: string;
  onPress: () => void;
  align?: 'center' | 'start';
};

export function TextLink({ label, onPress, align = 'center' }: TextLinkProps) {
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={label}
      onPress={onPress}
      testID={`link-${label}`}
      style={[styles.link, align === 'start' && styles.start]}
    >
      <AppText variant="link">{label}</AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  link: {
    minHeight: tapMin,
    alignItems: 'center',
    justifyContent: 'center',
  },
  start: {
    alignItems: 'flex-start',
  },
});
