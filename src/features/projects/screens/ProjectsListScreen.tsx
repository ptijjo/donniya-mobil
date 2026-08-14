import { useState } from 'react';
import { ActivityIndicator, StyleSheet } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { useRouter } from 'expo-router';

import { ProjectCard } from '@/features/projects/components/ProjectCard';
import { useProjects } from '@/features/projects/hooks';
import { errorMessage } from '@/lib/error-message';
import { spacing } from '@/theme';
import { AppText } from '@/ui/AppText';
import { Button } from '@/ui/Button';
import { ErrorBanner } from '@/ui/ErrorBanner';
import { PaginationBar } from '@/ui/PaginationBar';
import { Screen } from '@/ui/Screen';

const PAGE_SIZE = 10;

export function ProjectsListScreen() {
  const router = useRouter();
  const [page, setPage] = useState(1);
  const projects = useProjects({ page, limit: PAGE_SIZE });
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
  list: {
    flex: 1,
    marginTop: spacing.md,
  },
});
