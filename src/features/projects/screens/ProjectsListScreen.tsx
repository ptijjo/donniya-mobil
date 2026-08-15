import { useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, View } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { useRouter } from 'expo-router';

import { useGroups } from '@/features/groups/hooks';
import { ProjectCard } from '@/features/projects/components/ProjectCard';
import { useProjects } from '@/features/projects/hooks';
import { errorMessage } from '@/lib/error-message';
import { spacing } from '@/theme';
import { AppText } from '@/ui/AppText';
import { Button } from '@/ui/Button';
import { Chip } from '@/ui/Chip';
import { ErrorBanner } from '@/ui/ErrorBanner';
import { PaginationBar } from '@/ui/PaginationBar';
import { Screen } from '@/ui/Screen';

const PAGE_SIZE = 10;

export function ProjectsListScreen() {
  const router = useRouter();
  const [page, setPage] = useState(1);
  const [groupId, setGroupId] = useState<string | undefined>();
  const groups = useGroups({ limit: 50 });
  const projects = useProjects({ page, limit: PAGE_SIZE, groupId });
  const totalPages = projects.data?.totalPages ?? 0;

  return (
    <Screen
      scroll={false}
      tight
      showBack
      title="Projets"
      subtitle="Initiatives concrètes, rattachées à un groupe."
    >
      <ErrorBanner message={projects.error ? errorMessage(projects.error) : ''} />
      <Button label="Créer un projet" onPress={() => router.push('/(app)/projects/create')} />

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filters}
        contentContainerStyle={styles.filtersRow}
      >
        <Chip
          label="Tout"
          selected={!groupId}
          onPress={() => {
            setGroupId(undefined);
            setPage(1);
          }}
        />
        {(groups.data?.items ?? []).map((group) => (
          <Chip
            key={group.id}
            label={group.name}
            selected={groupId === group.id}
            onPress={() => {
              setGroupId(groupId === group.id ? undefined : group.id);
              setPage(1);
            }}
          />
        ))}
      </ScrollView>

      {projects.isLoading ? (
        <ActivityIndicator />
      ) : (
        <FlashList
          data={projects.data?.items ?? []}
          estimatedItemSize={130}
          style={styles.list}
          keyExtractor={(item) => item.id}
          refreshing={projects.isRefetching}
          onRefresh={() => {
            void projects.refetch();
          }}
          testID="projects-list"
          renderItem={({ item }) => (
            <ProjectCard
              project={item}
              onPress={() => router.push(`/(app)/projects/${item.id}`)}
            />
          )}
          ListEmptyComponent={
            <AppText variant="muted">Aucun projet pour l’instant.</AppText>
          }
        />
      )}

      <PaginationBar
        page={page}
        totalPages={totalPages}
        isLoading={projects.isFetching}
        onPrevious={() => setPage((p) => Math.max(1, p - 1))}
        onNext={() => setPage((p) => p + 1)}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  filters: {
    flexGrow: 0,
    marginTop: spacing.md,
  },
  filtersRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.xs,
  },
  list: {
    flex: 1,
    marginTop: spacing.md,
  },
});
