import { Pressable, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';

import {
  ERA_LABELS,
  ROLE_LABELS,
  type HeritageFigure,
} from '@/features/heritage/api';
import { colors, spacing, tapMin } from '@/theme';
import { AppText } from '@/ui/AppText';

type Props = {
  figure: HeritageFigure;
  onPress: () => void;
};

export function ProfileSavedFigureRow({ figure, onPress }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Héros ${figure.name}`}
      onPress={onPress}
      style={styles.row}
      testID={`profile-saved-figure-${figure.id}`}
    >
      {figure.imageUrl ? (
        <Image
          source={{ uri: figure.imageUrl }}
          style={styles.thumb}
          contentFit="cover"
          contentPosition="top"
          recyclingKey={figure.imageUrl}
        />
      ) : (
        <View style={[styles.thumb, styles.thumbEmpty]} />
      )}
      <View style={styles.copy}>
        <AppText variant="label" style={styles.title} numberOfLines={1}>
          {figure.name}
        </AppText>
        <AppText variant="muted" style={styles.meta} numberOfLines={1}>
          Héros · {ERA_LABELS[figure.era]} · {ROLE_LABELS[figure.role]}
        </AppText>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: tapMin,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.line,
  },
  thumb: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.card,
  },
  thumbEmpty: {
    borderWidth: 1,
    borderColor: colors.line,
  },
  copy: {
    flex: 1,
    gap: 2,
  },
  title: {
    marginBottom: 0,
  },
  meta: {
    fontSize: 12,
  },
});
