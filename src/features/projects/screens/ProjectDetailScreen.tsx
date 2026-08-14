import { ActivityIndicator, StyleSheet } from 'react-native';
import { useLocalSearchParams } from 'expo-router';

import { STATUS_LABELS } from '@/features/projects/api';
import { useProject, useToggleProjectMembership } from '@/features/projects/hooks';
import { errorMessage } from '@/lib/error-message';
import { spacing } from '@/theme';
import { AppText } from '@/ui/AppText';
import { Button } from '@/ui/Button';
import { ErrorBanner } from '@/ui/ErrorBanner';
import { Screen } from '@/ui/Screen';

export function ProjectDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const projectId = typeof id === 'string' ? id : '';
  const project = useProject(projectId);
  const membership = useToggleProjectMembership();

  if (project.isLoading) {
    return (
      <Screen showBack title="Projet">
        <ActivityIndicator />
      </Screen>
    );
  }

  if (!project.data) {
    return (
      <Screen showBack title="Projet">
        <ErrorBanner message={project.error ? errorMessage(project.error) : 'Projet introuvable'} />
      </Screen>
    );
  }

  const item = project.data;

  return (
    <Screen
      showBack
      title={item.name}
      subtitle={`${STATUS_LABELS[item.status]} · ${item.memberCount} membre${item.memberCount === 1 ? '' : 's'}`}
      refreshing={project.isRefetching}
      onRefresh={() => {
        void project.refetch();
      }}
      refreshTestID="project-detail-refresh"
    >
      <ErrorBanner
        message={
          (project.error ? errorMessage(project.error) : '') ||
          (membership.error ? errorMessage(membership.error) : '')
        }
      />
      {item.groupName ? <AppText variant="brand" style={styles.group}>{item.groupName}</AppText> : null}
      {item.description ? <AppText style={styles.body}>{item.description}</AppText> : null}
      <Button
        label={item.isMember ? 'Quitter le projet' : 'Rejoindre le projet'}
        loading={membership.isPending}
        onPress={() => membership.mutate({ id: item.id, isMember: item.isMember })}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  group: {
    marginBottom: spacing.md,
  },
  body: {
    marginBottom: spacing.lg,
    lineHeight: 22,
  },
});
