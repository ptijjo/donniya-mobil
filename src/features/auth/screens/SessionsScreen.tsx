import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { getSessionId } from '@/auth/session';
import { listSessions, revokeSession } from '@/features/auth/api';
import { errorMessage } from '@/lib/error-message';
import { colors, radius, spacing } from '@/theme';
import { AppText } from '@/ui/AppText';
import { Button } from '@/ui/Button';
import { ErrorBanner } from '@/ui/ErrorBanner';
import { Screen } from '@/ui/Screen';

export function SessionsScreen() {
  const client = useQueryClient();
  const sessions = useQuery({
    queryKey: ['auth', 'sessions'],
    queryFn: listSessions,
  });
  const currentId = useQuery({
    queryKey: ['auth', 'sessionId'],
    queryFn: getSessionId,
  });
  const revoke = useMutation({
    mutationFn: revokeSession,
    onSuccess: () => {
      client.invalidateQueries({ queryKey: ['auth', 'sessions'] });
    },
  });

  return (
    <Screen
      showBack
      title="Appareils connectés"
      subtitle="Maximum 3 sessions. Révoque un appareil pour en libérer un."
      refreshing={sessions.isRefetching || currentId.isRefetching}
      onRefresh={() => {
        void Promise.all([sessions.refetch(), currentId.refetch()]);
      }}
      refreshTestID="sessions-refresh"
    >
      <ErrorBanner message={sessions.error ? errorMessage(sessions.error) : ''} />
      {sessions.isLoading ? <ActivityIndicator color={colors.brand} /> : null}
      {(sessions.data ?? []).map((session) => (
        <View key={session.id} style={styles.row}>
          <AppText>
            {session.userAgent || 'Appareil'}
            {session.id === currentId.data ? ' · cet appareil' : ''}
          </AppText>
          <AppText variant="muted">{session.createdAt}</AppText>
          {session.id !== currentId.data ? (
            <Button
              label="Révoquer"
              variant="ghost"
              loading={revoke.isPending}
              onPress={() => revoke.mutate(session.id)}
            />
          ) : null}
        </View>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: {
    backgroundColor: colors.card,
    borderColor: colors.line,
    borderWidth: 1,
    borderRadius: radius.xl,
    padding: spacing.lg,
    marginBottom: spacing.md,
    gap: spacing.xs,
  },
});
