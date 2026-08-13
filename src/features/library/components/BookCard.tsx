import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';

import { THEME_LABELS, type LibraryBook } from '@/features/library/api';
import { colors, radius, spacing, tapMin } from '@/theme';
import { AppText } from '@/ui/AppText';

type Props = {
  book: LibraryBook;
  onPress: () => void;
};

export function BookCard({ book, onPress }: Props) {
  const [imageError, setImageError] = useState(false);
  const showCover = Boolean(book.coverUrl) && !imageError;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={book.title}
      onPress={onPress}
      style={styles.card}
      testID={`library-card-${book.id}`}
    >
      {showCover ? (
        <Image
          source={{ uri: book.coverUrl }}
          style={styles.cover}
          contentFit="cover"
          recyclingKey={book.coverUrl}
          onError={() => setImageError(true)}
          accessibilityIgnoresInvertColors
        />
      ) : null}
      <View style={styles.copy}>
        <AppText variant="body" style={styles.title}>
          {book.title}
        </AppText>
        <AppText variant="muted" style={styles.author}>
          {book.authorName}
        </AppText>
        <View style={styles.meta}>
          <AppText variant="muted">{THEME_LABELS[book.theme]}</AppText>
        </View>
        <AppText numberOfLines={3} style={styles.summary}>
          {book.summary}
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
  cover: {
    width: 72,
    height: 96,
    borderRadius: radius.xl,
    backgroundColor: colors.line,
    alignSelf: 'center',
  },
  copy: {
    flex: 1,
  },
  title: {
    color: colors.ink,
    fontWeight: '700',
    marginBottom: 0,
  },
  author: {
    marginTop: spacing.xs,
  },
  meta: {
    marginVertical: spacing.sm,
  },
  summary: {
    color: colors.ink,
  },
});
