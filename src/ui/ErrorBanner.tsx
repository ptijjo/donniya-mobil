import { StyleSheet, View } from 'react-native';

import { colors, radius } from '@/theme';
import { AppText } from '@/ui/AppText';

export function ErrorBanner({ message }: { message: string }) {
  if (!message) {
    return null;
  }

  return (
    <View accessibilityLiveRegion="polite" style={styles.banner}>
      <AppText variant="danger">{message}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    marginBottom: 16,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.danger,
    backgroundColor: colors.card,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
});
