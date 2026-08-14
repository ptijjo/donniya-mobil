import { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

import { BookCard } from '@/features/library/components/BookCard';
import { THEME_LABELS, type LibraryTheme } from '@/features/library/api';
import { useLibraryBooks, useToggleLibrarySave } from '@/features/library/hooks';
import { errorMessage } from '@/lib/error-message';
import { colors, radius, spacing } from '@/theme';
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
  const [query, setQuery] = useState('');
  const [debouncedQ, setDebouncedQ] = useState('');
  const [page, setPage] = useState(1);
  const books = useLibraryBooks({
    theme,
    q: debouncedQ || undefined,
    page,
    limit: PAGE_SIZE,
  });
  const toggleSave = useToggleLibrarySave();

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQ(query.trim()), 300);
    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    setPage(1);
  }, [theme, debouncedQ]);

  const totalPages = books.data?.totalPages ?? 0;

  return (
    <Screen
      scroll={false}
      tight
      showBack
      title="Bibliothèque"
      titleVariant="display"
      subtitle="Ouvrages pour apprendre et transmettre"
    >
      <ErrorBanner message={books.error ? errorMessage(books.error) : ''} />

      <View style={styles.search}>
        <Ionicons name="search-outline" size={20} color={colors.muted} />
        <TextInput
          accessibilityLabel="Rechercher un livre"
          placeholder="Rechercher un livre…"
          placeholderTextColor={colors.muted}
          value={query}
          onChangeText={setQuery}
          style={styles.searchInput}
          testID="library-search"
          autoCorrect={false}
          returnKeyType="search"
        />
      </View>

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
          refreshing={books.isRefetching}
          onRefresh={() => {
            void books.refetch();
          }}
          testID="library-list"
          renderItem={({ item }) => (
            <BookCard
              book={item}
              onPress={() => router.push(`/(app)/library/${item.id}`)}
              onToggleSave={() =>
                toggleSave.mutate({ id: item.id, saved: item.savedByMe })
              }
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
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.card,
    borderColor: colors.line,
    borderWidth: 1,
    borderRadius: radius.xl,
    paddingHorizontal: spacing.md,
    marginBottom: spacing.md,
    minHeight: 48,
  },
  searchInput: {
    flex: 1,
    color: colors.ink,
    fontSize: 16,
    paddingVertical: spacing.sm,
  },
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
