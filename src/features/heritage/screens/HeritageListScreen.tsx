import { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, View } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { useRouter } from 'expo-router';

import { FigureCard } from '@/features/heritage/components/FigureCard';
import {
  ERA_LABELS,
  ROLE_LABELS,
  type HeritageEra,
  type HeritageRole,
} from '@/features/heritage/api';
import { useHeritageFigures } from '@/features/heritage/hooks';
import { errorMessage } from '@/lib/error-message';
import { colors, spacing } from '@/theme';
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
  const [page, setPage] = useState(1);
  const figures = useHeritageFigures({ era, role, page, limit: PAGE_SIZE });

  useEffect(() => {
    setPage(1);
  }, [era, role]);

  const totalPages = figures.data?.totalPages ?? 0;

  return (
    <Screen scroll={false} tight showBack title="Héros" subtitle="Figures de l’histoire afrodescendante">
      <ErrorBanner message={figures.error ? errorMessage(figures.error) : ''} />

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filters}>
        <View style={styles.chips}>
          <Chip
            label="Toutes époques"
            selected={!era}
            onPress={() => setEra(undefined)}
          />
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
          renderItem={({ item }) => (
            <FigureCard
              figure={item}
              onPress={() => router.push(`/(app)/heritage/${item.id}`)}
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
