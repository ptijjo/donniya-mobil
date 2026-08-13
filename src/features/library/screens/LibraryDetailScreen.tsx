import { ActivityIndicator, StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import { useLocalSearchParams } from 'expo-router';

import { THEME_LABELS } from '@/features/library/api';
import { useLibraryBook } from '@/features/library/hooks';
import { errorMessage } from '@/lib/error-message';
import { colors, radius, spacing } from '@/theme';
import { AppText } from '@/ui/AppText';
import { ErrorBanner } from '@/ui/ErrorBanner';
import { Screen } from '@/ui/Screen';

export function LibraryDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const book = useLibraryBook(id ?? '');

  if (book.isLoading) {
    return (
      <Screen showBack title="Ouvrage">
        <ActivityIndicator color={colors.brand} />
      </Screen>
    );
  }

  if (book.error || !book.data) {
    return (
      <Screen showBack title="Ouvrage">
        <ErrorBanner message={errorMessage(book.error ?? new Error('Introuvable'))} />
      </Screen>
    );
  }

  const item = book.data;

  return (
    <Screen showBack title={item.title}>
      {item.coverUrl ? (
        <Image
          source={{ uri: item.coverUrl }}
          style={styles.cover}
          contentFit="cover"
          recyclingKey={item.coverUrl}
        />
      ) : null}
      <AppText variant="subtitle" style={styles.author}>
        {item.authorName}
      </AppText>
      <AppText variant="muted" style={styles.meta}>
        {THEME_LABELS[item.theme]}
      </AppText>
      <AppText style={styles.summary}>{item.summary}</AppText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  cover: {
    width: '100%',
    height: 280,
    borderRadius: radius.xl,
    marginBottom: spacing.lg,
    backgroundColor: colors.line,
  },
  author: {
    color: colors.ink,
    marginBottom: spacing.xs,
  },
  meta: {
    marginBottom: spacing.lg,
  },
  summary: {
    color: colors.ink,
    lineHeight: 22,
  },
});
