import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';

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
  onToggleSave?: () => void;
};

export function FigureCard({ figure, onPress, onToggleSave }: Props) {
  const [imageError, setImageError] = useState(false);
  const showImage = Boolean(figure.imageUrl) && !imageError;

  return (
    <View style={styles.card}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={figure.name}
        onPress={onPress}
        style={styles.main}
        testID={`heritage-card-${figure.id}`}
      >
        {showImage ? (
          <Image
            source={{ uri: figure.imageUrl }}
            style={styles.image}
            contentFit="cover"
            contentPosition="top"
            recyclingKey={figure.imageUrl}
            onError={() => setImageError(true)}
            accessibilityIgnoresInvertColors
          />
        ) : null}
        <View style={styles.copy}>
          <AppText variant="display" style={styles.name}>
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
      {onToggleSave ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={
            figure.savedByMe ? 'Retirer des enregistrés' : 'Enregistrer'
          }
          hitSlop={12}
          onPress={onToggleSave}
          style={styles.saveBtn}
          testID={`heritage-save-${figure.id}`}
        >
          <Ionicons
            name={figure.savedByMe ? 'bookmark' : 'bookmark-outline'}
            size={22}
            color={colors.gold}
          />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    minHeight: tapMin,
    flexDirection: 'row',
    alignItems: 'stretch',
    backgroundColor: colors.card,
    borderColor: colors.line,
    borderWidth: 1,
    borderRadius: radius.xl,
    marginBottom: spacing.md,
    overflow: 'hidden',
  },
  main: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    paddingRight: spacing.xxl,
  },
  image: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: colors.line,
    alignSelf: 'center',
    overflow: 'hidden',
  },
  copy: {
    flex: 1,
  },
  name: {
    color: colors.ink,
    fontSize: 18,
    lineHeight: 24,
    marginBottom: spacing.xs,
  },
  saveBtn: {
    position: 'absolute',
    top: spacing.sm,
    right: spacing.sm,
    minWidth: tapMin,
    minHeight: tapMin,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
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
