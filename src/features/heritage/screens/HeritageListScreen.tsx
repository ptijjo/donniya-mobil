import { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

import { FigureCard } from '@/features/heritage/components/FigureCard';
import {
  ERA_LABELS,
  ROLE_LABELS,
  type HeritageEra,
  type HeritageRole,
} from '@/features/heritage/api';
import { useHeritageFigures, useToggleHeritageSave } from '@/features/heritage/hooks';
import { errorMessage } from '@/lib/error-message';
import { colors, radius, spacing } from '@/theme';
import { AppText } from '@/ui/AppText';
import { Chip } from '@/ui/Chip';
import { ErrorBanner } from '@/ui/ErrorBanner';
import { PaginationBar } from '@/ui/PaginationBar';
import { Screen } from '@/ui/Screen';

const ERAS = Object.keys(ERA_LABELS) as HeritageEra[];
const ROLES = Object.keys(ROLE_LABELS) as HeritageRole[];
const PAGE_SIZE = 10;

export function HeritageListScreen() {
  const router = useRouter();
  const [era, setEra] = useState<HeritageEra | undefined>();
  const [role, setRole] = useState<HeritageRole | undefined>();
  const [query, setQuery] = useState('');
  const [debouncedQ, setDebouncedQ] = useState('');
  const [page, setPage] = useState(1);
  const figures = useHeritageFigures({
    era,
    role,
    q: debouncedQ || undefined,
    page,
    limit: PAGE_SIZE,
  });
  const toggleSave = useToggleHeritageSave();

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQ(query.trim()), 300);
    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    setPage(1);
  }, [era, role, debouncedQ]);

  const totalPages = figures.data?.totalPages ?? 0;

  return (
    <Screen
      scroll={false}
      tight
      showBack
      title="Héros"
      titleVariant="display"
      subtitle="Figures de l’histoire afrodescendante"
    >
      <ErrorBanner message={figures.error ? errorMessage(figures.error) : ''} />

      <View style={styles.search}>
        <Ionicons name="search-outline" size={20} color={colors.muted} />
        <TextInput
          accessibilityLabel="Rechercher un héros"
          placeholder="Rechercher un héros…"
          placeholderTextColor={colors.muted}
          value={query}
          onChangeText={setQuery}
          style={styles.searchInput}
          testID="heritage-search"
          autoCorrect={false}
          returnKeyType="search"
        />
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filters}>
        <View style={styles.chips}>
          <Chip label="Toutes époques" selected={!era} onPress={() => setEra(undefined)} />
          {ERAS.map((value) => (
            <Chip
              key={value}
              label={ERA_LABELS[value]}
              selected={era === value}
              onPress={() => setEra(value)}
            />
          ))}
        </View>
      </ScrollView>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filters}>
        <View style={styles.chips}>
          <Chip label="Tous rôles" selected={!role} onPress={() => setRole(undefined)} />
          {ROLES.map((value) => (
            <Chip
              key={value}
              label={ROLE_LABELS[value]}
              selected={role === value}
              onPress={() => setRole(value)}
            />
          ))}
        </View>
      </ScrollView>

      {figures.isLoading ? (
        <ActivityIndicator color={colors.brand} />
      ) : (
        <FlashList
          data={figures.data?.items ?? []}
          estimatedItemSize={140}
          style={styles.list}
          keyExtractor={(item) => item.id}
          refreshing={figures.isRefetching}
          onRefresh={() => {
            void figures.refetch();
          }}
          testID="heritage-list"
          renderItem={({ item }) => (
            <FigureCard
              figure={item}
              onPress={() => router.push(`/(app)/heritage/${item.id}`)}
              onToggleSave={() =>
                toggleSave.mutate({ id: item.id, saved: item.savedByMe })
              }
            />
          )}
          ListEmptyComponent={
            <AppText variant="muted">Aucune figure pour ces filtres.</AppText>
          }
        />
      )}

      <PaginationBar
        page={page}
        totalPages={totalPages}
        isLoading={figures.isFetching}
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
