import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { Redirect } from 'expo-router';

import {
  reportReasonLabel,
  reportTargetLabel,
  type Report,
} from '@/features/moderation/api';
import { useCreateSanction, useOpenReports, useResolveReport } from '@/features/moderation/hooks';
import { useMe } from '@/features/users/hooks';
import { errorMessage } from '@/lib/error-message';
import { colors, radius, spacing } from '@/theme';
import { AppText } from '@/ui/AppText';
import { Button } from '@/ui/Button';
import { ErrorBanner } from '@/ui/ErrorBanner';
import { Screen } from '@/ui/Screen';

export function ModerationScreen() {
  const me = useMe();
  const reports = useOpenReports();
  const resolve = useResolveReport();
  const sanction = useCreateSanction();

  const canModerate = me.data?.role === 'MODERATOR' || me.data?.role === 'ADMIN';

  if (me.isLoading) {
    return (
      <Screen showBack title="Modération">
        <ActivityIndicator color={colors.brand} />
      </Screen>
    );
  }

  if (!canModerate) {
    return <Redirect href="/(app)/(tabs)/profile" />;
  }

  const busy = resolve.isPending || sanction.isPending;
  const actionError = resolve.error ?? sanction.error;

  function onSanction(report: Report, type: 'warning' | 'suspend' | 'ban') {
    if (report.targetType !== 'user') return;
    sanction.mutate({
      userId: report.targetId,
      type,
      reason: report.reason,
    });
  }

  return (
    <Screen
      showBack
      title="Modération"
      subtitle="Signalements ouverts — approuver, masquer, supprimer ou sanctionner."
      refreshing={reports.isRefetching}
      onRefresh={() => {
        void reports.refetch();
      }}
      refreshTestID="moderation-refresh"
    >
      <ErrorBanner
        message={
          reports.error
            ? errorMessage(reports.error)
            : actionError
              ? errorMessage(actionError)
              : ''
        }
      />
      {reports.isLoading ? <ActivityIndicator color={colors.brand} /> : null}
      {(reports.data ?? []).map((report) => (
        <View key={report.id} style={styles.card} testID={`moderation-report-${report.id}`}>
          <AppText variant="label">
            {reportTargetLabel(report.targetType)} · {reportReasonLabel(report.reason)}
          </AppText>
          {report.details ? <AppText variant="muted">{report.details}</AppText> : null}
          <View style={styles.actions}>
            <Button
              label="Approuver"
              variant="ghost"
              disabled={busy}
              onPress={() => resolve.mutate({ id: report.id, action: 'approve' })}
            />
            <Button
              label="Masquer"
              variant="ghost"
              disabled={busy}
              onPress={() => resolve.mutate({ id: report.id, action: 'hide' })}
            />
            <Button
              label="Supprimer"
              variant="ghost"
              disabled={busy}
              onPress={() => resolve.mutate({ id: report.id, action: 'delete' })}
            />
            <Button
              label="Rejeter"
              variant="ghost"
              disabled={busy}
              onPress={() => resolve.mutate({ id: report.id, action: 'reject' })}
            />
          </View>
          {report.targetType === 'user' ? (
            <View style={styles.actions}>
              <Button
                label="Avertir"
                variant="ghost"
                disabled={busy}
                onPress={() => onSanction(report, 'warning')}
              />
              <Button
                label="Suspendre"
                variant="ghost"
                disabled={busy}
                onPress={() => onSanction(report, 'suspend')}
              />
              <Button
                label="Bannir"
                variant="ghost"
                disabled={busy}
                onPress={() => onSanction(report, 'ban')}
              />
            </View>
          ) : null}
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
