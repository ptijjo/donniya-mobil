import { StyleSheet, View } from 'react-native';

import { colors, night, radius } from '@/theme';
import { AppText } from '@/ui/AppText';

export function ErrorBanner({
  message,
  tone = 'day',
}: {
  message: string;
  tone?: 'day' | 'night';
}) {
  if (!message) {
    return null;
  }

  const nightTone = tone === 'night';

  return (
    <View
      accessibilityLiveRegion="polite"
      style={[styles.banner, nightTone ? styles.bannerNight : null]}
    >
      <AppText style={nightTone ? styles.textNight : undefined} variant="danger">
        {message}
      </AppText>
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
  bannerNight: {
    borderColor: night.danger,
    backgroundColor: night.card,
  },
  textNight: {
    color: night.danger,
  },
});
