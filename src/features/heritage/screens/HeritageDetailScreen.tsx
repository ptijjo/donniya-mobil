import { ActivityIndicator, StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import { useLocalSearchParams } from 'expo-router';

import { ERA_LABELS, ROLE_LABELS } from '@/features/heritage/api';
import { useHeritageFigure } from '@/features/heritage/hooks';
import { errorMessage } from '@/lib/error-message';
import { colors, radius, spacing } from '@/theme';
import { AppText } from '@/ui/AppText';
import { ErrorBanner } from '@/ui/ErrorBanner';
import { Screen } from '@/ui/Screen';

export function HeritageDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const figure = useHeritageFigure(id ?? '');

  if (figure.isLoading) {
    return (
      <Screen showBack title="Figure">
        <ActivityIndicator color={colors.brand} />
      </Screen>
    );
  }

  if (figure.error || !figure.data) {
    return (
      <Screen showBack title="Figure">
        <ErrorBanner message={errorMessage(figure.error ?? new Error('Introuvable'))} />
      </Screen>
    );
  }

  const item = figure.data;

  return (
    <Screen showBack title={item.name}>
      {item.imageUrl ? (
        <Image
          source={{ uri: item.imageUrl }}
          style={styles.image}
          contentFit="cover"
          recyclingKey={item.imageUrl}
        />
      ) : null}
      <AppText variant="muted" style={styles.meta}>
        {ERA_LABELS[item.era]} · {ROLE_LABELS[item.role]}
      </AppText>
      <AppText style={styles.body}>{item.body}</AppText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  image: {
    width: '100%',
    height: 220,
    borderRadius: radius.xl,
    marginBottom: spacing.lg,
    backgroundColor: colors.line,
  },
  meta: {
    marginBottom: spacing.lg,
  },
  body: {
    color: colors.ink,
    lineHeight: 22,
  },
});
