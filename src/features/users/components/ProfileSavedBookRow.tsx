import { Pressable, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';

import { THEME_LABELS, type LibraryBook } from '@/features/library/api';
import { colors, radius, spacing, tapMin } from '@/theme';
import { AppText } from '@/ui/AppText';

type Props = {
  book: LibraryBook;
  onPress: () => void;
};

export function ProfileSavedBookRow({ book, onPress }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Livre ${book.title}`}
      onPress={onPress}
      style={styles.row}
      testID={`profile-saved-book-${book.id}`}
    >
      {book.coverUrl ? (
        <Image
          source={{ uri: book.coverUrl }}
          style={styles.cover}
          contentFit="cover"
          recyclingKey={book.coverUrl}
        />
      ) : (
        <View style={[styles.cover, styles.coverEmpty]} />
      )}
      <View style={styles.copy}>
        <AppText variant="label" style={styles.title} numberOfLines={2}>
          {book.title}
        </AppText>
        <AppText variant="muted" style={styles.meta} numberOfLines={1}>
          Livre · {book.authorName} · {THEME_LABELS[book.theme]}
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
  cover: {
    width: 40,
    height: 56,
    borderRadius: radius.md,
    backgroundColor: colors.card,
  },
  coverEmpty: {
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
