import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';

import { ERA_LABELS, ROLE_LABELS } from '@/features/heritage/api';
import { useHeritageFigure, useToggleHeritageSave } from '@/features/heritage/hooks';
import { errorMessage } from '@/lib/error-message';
import { colors, spacing, tapMin } from '@/theme';
import { AppText } from '@/ui/AppText';
import { BleedImage } from '@/ui/BleedImage';
import { ErrorBanner } from '@/ui/ErrorBanner';
import { Screen } from '@/ui/Screen';

export function HeritageDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const figure = useHeritageFigure(id ?? '');
  const toggleSave = useToggleHeritageSave();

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
    <Screen
      showBack
      title={item.name}
      titleVariant="display"
      refreshing={figure.isRefetching}
      onRefresh={() => {
        void figure.refetch();
      }}
      refreshTestID="heritage-detail-refresh"
      header={
        <View style={styles.headerActions}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={item.savedByMe ? 'Retirer des enregistrés' : 'Enregistrer'}
            onPress={() => toggleSave.mutate({ id: item.id, saved: item.savedByMe })}
            style={styles.saveBtn}
            testID={`heritage-detail-save-${item.id}`}
          >
            <Ionicons
              name={item.savedByMe ? 'bookmark' : 'bookmark-outline'}
              size={24}
              color={colors.gold}
            />
          </Pressable>
        </View>
      }
    >
      {item.imageUrl ? (
        <BleedImage
          uri={item.imageUrl}
          style={styles.image}
          contentPosition="top"
          recyclingKey={item.imageUrl}
          accessibilityLabel={`Portrait de ${item.name}`}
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
  headerActions: {
    alignItems: 'flex-end',
    marginBottom: spacing.sm,
  },
  saveBtn: {
    minWidth: tapMin,
    minHeight: tapMin,
    alignItems: 'center',
    justifyContent: 'center',
  },
  image: {
    width: '100%',
    height: 340,
    marginHorizontal: -8,
    marginBottom: spacing.lg,
  },
  meta: {
    marginBottom: spacing.lg,
  },
  body: {
    color: colors.ink,
    lineHeight: 22,
  },
});
