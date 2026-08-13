import { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, View } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { useRouter } from 'expo-router';

import { BookCard } from '@/features/library/components/BookCard';
import { THEME_LABELS, type LibraryTheme } from '@/features/library/api';
import { useLibraryBooks } from '@/features/library/hooks';
import { errorMessage } from '@/lib/error-message';
import { colors, spacing } from '@/theme';
import { AppText } from '@/ui/AppText';
import { Chip } from '@/ui/Chip';
import { ErrorBanner } from '@/ui/ErrorBanner';
import { PaginationBar } from '@/ui/PaginationBar';
import { Screen } from '@/ui/Screen';

const THEMES = Object.keys(THEME_LABELS) as LibraryTheme[];
const PAGE_SIZE = 10;

export function LibraryListScreen() {
  const router = useRouter();
  const [theme, setTheme] = useState<LibraryTheme | undefined>();
  const [page, setPage] = useState(1);
  const books = useLibraryBooks({ theme, page, limit: PAGE_SIZE });

  useEffect(() => {
    setPage(1);
  }, [theme]);

  const totalPages = books.data?.totalPages ?? 0;

  return (
    <Screen
      scroll={false}
      tight
      showBack
      title="Bibliothèque"
      subtitle="Ouvrages pour apprendre et transmettre"
    >
      <ErrorBanner message={books.error ? errorMessage(books.error) : ''} />

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filters}>
        <View style={styles.chips}>
          <Chip label="Tous thèmes" selected={!theme} onPress={() => setTheme(undefined)} />
          {THEMES.map((value) => (
            <Chip
              key={value}
              label={THEME_LABELS[value]}
              selected={theme === value}
              onPress={() => setTheme(value)}
            />
          ))}
        </View>
      </ScrollView>

      {books.isLoading ? (
        <ActivityIndicator color={colors.brand} />
      ) : (
        <FlashList
          data={books.data?.items ?? []}
          estimatedItemSize={140}
          style={styles.list}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <BookCard
              book={item}
              onPress={() => router.push(`/(app)/library/${item.id}`)}
            />
          )}
          ListEmptyComponent={
            <AppText variant="muted">Aucun ouvrage pour ce thème.</AppText>
          }
        />
      )}

      <PaginationBar
        page={page}
        totalPages={totalPages}
        isLoading={books.isFetching}
        onPrevious={() => setPage((p) => Math.max(1, p - 1))}
        onNext={() => setPage((p) => p + 1)}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  filters: {
    flexGrow: 0,
    marginBottom: spacing.sm,
  },
  chips: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingVertical: spacing.xs,
  },
  list: {
    flex: 1,
  },
});
