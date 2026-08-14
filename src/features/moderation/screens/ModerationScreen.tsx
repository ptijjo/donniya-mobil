import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { useOpenReports, useResolveReport } from '@/features/moderation/hooks';
import { errorMessage } from '@/lib/error-message';
import { colors, radius, spacing } from '@/theme';
import { AppText } from '@/ui/AppText';
import { Button } from '@/ui/Button';
import { ErrorBanner } from '@/ui/ErrorBanner';
import { Screen } from '@/ui/Screen';

export function ModerationScreen() {
  const reports = useOpenReports();
  const resolve = useResolveReport();

  return (
    <Screen
      showBack
      title="Modération"
      subtitle="Signalements ouverts."
      refreshing={reports.isRefetching}
      onRefresh={() => {
        void reports.refetch();
      }}
      refreshTestID="moderation-refresh"
    >
      <ErrorBanner message={reports.error ? errorMessage(reports.error) : ''} />
      {reports.isLoading ? <ActivityIndicator color={colors.brand} /> : null}
      {(reports.data ?? []).map((report) => (
        <View key={report.id} style={styles.card}>
          <AppText variant="label">
            {report.targetType} · {report.reason}
          </AppText>
          {report.details ? <AppText variant="muted">{report.details}</AppText> : null}
          <View style={styles.actions}>
            <Button
              label="Masquer"
              variant="ghost"
              onPress={() => resolve.mutate({ id: report.id, action: 'hide' })}
            />
            <Button
              label="Supprimer"
              variant="ghost"
              onPress={() => resolve.mutate({ id: report.id, action: 'delete' })}
            />
            <Button
              label="Rejeter"
              variant="ghost"
              onPress={() => resolve.mutate({ id: report.id, action: 'reject' })}
            />
          </View>
        </View>
      ))}
      {!reports.isLoading && (reports.data ?? []).length === 0 ? (
        <AppText variant="muted">Aucun signalement ouvert.</AppText>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderColor: colors.line,
    borderWidth: 1,
    borderRadius: radius.xl,
    padding: spacing.lg,
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  actions: {
    gap: spacing.sm,
  },
});
