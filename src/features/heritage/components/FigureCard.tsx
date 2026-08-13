import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';

import {
  ERA_LABELS,
  ROLE_LABELS,
  type HeritageFigure,
} from '@/features/heritage/api';
import { colors, radius, spacing, tapMin } from '@/theme';
import { AppText } from '@/ui/AppText';

type Props = {
  figure: HeritageFigure;
  onPress: () => void;
};

export function FigureCard({ figure, onPress }: Props) {
  const [imageError, setImageError] = useState(false);
  const showImage = Boolean(figure.imageUrl) && !imageError;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={figure.name}
      onPress={onPress}
      style={styles.card}
      testID={`heritage-card-${figure.id}`}
    >
      {showImage ? (
        <Image
          source={{ uri: figure.imageUrl }}
          style={styles.image}
          contentFit="cover"
          recyclingKey={figure.imageUrl}
          onError={() => setImageError(true)}
          accessibilityIgnoresInvertColors
        />
      ) : null}
      <View style={styles.copy}>
        <AppText variant="body" style={styles.name}>
          {figure.name}
        </AppText>
        <View style={styles.meta}>
          <AppText variant="muted">{ERA_LABELS[figure.era]}</AppText>
          <AppText variant="muted"> · </AppText>
          <AppText variant="muted">{ROLE_LABELS[figure.role]}</AppText>
        </View>
        <AppText numberOfLines={3} style={styles.body}>
          {figure.body}
        </AppText>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    minHeight: tapMin,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.card,
    borderColor: colors.line,
    borderWidth: 1,
    borderRadius: radius.xl,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  image: {
    width: 88,
    height: 88,
    borderRadius: radius.xl,
    backgroundColor: colors.line,
    alignSelf: 'center',
  },
  copy: {
    flex: 1,
  },
  name: {
    color: colors.ink,
    fontWeight: '700',
    marginBottom: spacing.xs,
  },
  meta: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: spacing.sm,
  },
  body: {
    color: colors.ink,
  },
});
