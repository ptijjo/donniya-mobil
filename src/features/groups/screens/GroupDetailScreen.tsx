import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';

import { useGroup, useToggleGroupMembership } from '@/features/groups/hooks';
import { useProjects } from '@/features/projects/hooks';
import { ProjectCard } from '@/features/projects/components/ProjectCard';
import { errorMessage } from '@/lib/error-message';
import { spacing } from '@/theme';
import { AppText } from '@/ui/AppText';
import { Button } from '@/ui/Button';
import { ErrorBanner } from '@/ui/ErrorBanner';
import { Screen } from '@/ui/Screen';

export function GroupDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const groupId = typeof id === 'string' ? id : '';
  const group = useGroup(groupId);
  const membership = useToggleGroupMembership();
  const projects = useProjects({ groupId, limit: 20 });

  if (group.isLoading) {
    return (
      <Screen showBack title="Groupe">
        <ActivityIndicator />
      </Screen>
    );
  }

  if (!group.data) {
    return (
      <Screen showBack title="Groupe">
        <ErrorBanner message={group.error ? errorMessage(group.error) : 'Groupe introuvable'} />
      </Screen>
    );
  }

  const item = group.data;

  return (
    <Screen
      showBack
      title={item.name}
      subtitle={`${item.memberCount} membre${item.memberCount === 1 ? '' : 's'}`}
      refreshing={group.isRefetching || projects.isRefetching}
      onRefresh={() => {
        void Promise.all([group.refetch(), projects.refetch()]);
      }}
      refreshTestID="group-detail-refresh"
    >
      <ErrorBanner
        message={
          (group.error ? errorMessage(group.error) : '') ||
          (membership.error ? errorMessage(membership.error) : '')
        }
      />
      {item.description ? <AppText style={styles.body}>{item.description}</AppText> : null}

      <Button
        label={item.isMember ? 'Quitter le groupe' : 'Rejoindre'}
        loading={membership.isPending}
        onPress={() => membership.mutate({ id: item.id, isMember: item.isMember })}
      />

      <View style={styles.section}>
        <AppText variant="label">Projets du groupe</AppText>
        {(projects.data?.items ?? []).map((project) => (
          <ProjectCard
            key={project.id}
            project={project}
            onPress={() => router.push(`/(app)/projects/${project.id}`)}
          />
        ))}
        {!projects.isLoading && (projects.data?.items ?? []).length === 0 ? (
          <AppText variant="muted">Pas encore de projet ici.</AppText>
        ) : null}
        {item.isMember ? (
          <Button
            label="Proposer un projet"
            onPress={() =>
              router.push({ pathname: '/(app)/projects/create', params: { groupId: item.id } })
            }
          />
        ) : null}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: {
    marginBottom: spacing.lg,
    lineHeight: 22,
  },
  section: {
    marginTop: spacing.xl,
    gap: spacing.sm,
  },
});
