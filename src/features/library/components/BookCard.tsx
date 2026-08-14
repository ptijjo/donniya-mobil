import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';

import { THEME_LABELS, type LibraryBook } from '@/features/library/api';
import { colors, radius, spacing, tapMin } from '@/theme';
import { AppText } from '@/ui/AppText';

type Props = {
  book: LibraryBook;
  onPress: () => void;
  onToggleSave?: () => void;
};

export function BookCard({ book, onPress, onToggleSave }: Props) {
  const [imageError, setImageError] = useState(false);
  const showCover = Boolean(book.coverUrl) && !imageError;

  return (
    <View style={styles.card}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={book.title}
        onPress={onPress}
        style={styles.main}
        testID={`library-card-${book.id}`}
      >
        {showCover ? (
          <Image
            source={{ uri: book.coverUrl }}
            style={styles.cover}
            contentFit="contain"
            recyclingKey={book.coverUrl}
            onError={() => setImageError(true)}
            accessibilityIgnoresInvertColors
          />
        ) : null}
        <View style={styles.copy}>
          <AppText variant="display" style={styles.title}>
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
      {onToggleSave ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={book.savedByMe ? 'Retirer des enregistrés' : 'Enregistrer'}
          hitSlop={12}
          onPress={onToggleSave}
          style={styles.saveBtn}
          testID={`library-save-${book.id}`}
        >
          <Ionicons
            name={book.savedByMe ? 'bookmark' : 'bookmark-outline'}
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
    fontSize: 18,
    lineHeight: 24,
    marginBottom: 0,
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
