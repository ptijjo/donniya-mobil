import { Pressable, StyleSheet, View } from 'react-native';

import { STATUS_LABELS, type Project } from '@/features/projects/api';
import { colors, radius, spacing, tapMin } from '@/theme';
import { AppText } from '@/ui/AppText';

type ProjectCardProps = {
  project: Project;
  onPress: () => void;
};

export function ProjectCard({ project, onPress }: ProjectCardProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Projet ${project.name}`}
      onPress={onPress}
      style={styles.card}
      testID={`project-${project.id}`}
    >
      <View style={styles.top}>
        <AppText variant="label" style={styles.name}>
          {project.name}
        </AppText>
        <AppText variant="muted">{STATUS_LABELS[project.status]}</AppText>
      </View>
      {project.groupName ? <AppText variant="brand">{project.groupName}</AppText> : null}
      {project.description ? (
        <AppText variant="muted" numberOfLines={3}>
          {project.description}
        </AppText>
      ) : null}
      <AppText variant="muted">
        {project.memberCount} membre{project.memberCount === 1 ? '' : 's'}
        {project.isMember ? ' · tu participes' : ''}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    minHeight: tapMin,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.xl,
    padding: spacing.lg,
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  top: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    gap: spacing.md,
  },
  name: {
    marginBottom: 0,
    flexShrink: 1,
    fontWeight: '700',
  },
});
