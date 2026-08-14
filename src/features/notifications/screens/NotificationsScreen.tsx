import { ActivityIndicator, Pressable, StyleSheet } from 'react-native';

import { notificationLabel } from '@/features/notifications/api';
import {
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
  useNotifications,
} from '@/features/notifications/hooks';
import { errorMessage } from '@/lib/error-message';
import { colors, spacing } from '@/theme';
import { AppText } from '@/ui/AppText';
import { ErrorBanner } from '@/ui/ErrorBanner';
import { Screen } from '@/ui/Screen';
import { TextLink } from '@/ui/TextLink';

export function NotificationsScreen() {
  const list = useNotifications();
  const markRead = useMarkNotificationRead();
  const markAll = useMarkAllNotificationsRead();

  return (
    <Screen
      showBack
      title="Notifications"
      tight
      refreshing={list.isRefetching}
      onRefresh={() => {
        void list.refetch();
      }}
      refreshTestID="notifications-refresh"
    >
      <ErrorBanner message={list.error ? errorMessage(list.error) : ''} />
      {(list.data ?? []).some((item) => !item.read) ? (
        <TextLink
          align="start"
          label="Tout marquer comme lu"
          onPress={() => markAll.mutate()}
        />
      ) : null}
      {list.isLoading ? <ActivityIndicator color={colors.brand} /> : null}
      {(list.data ?? []).map((item) => (
        <Pressable
          key={item.id}
          accessibilityRole="button"
          accessibilityLabel={notificationLabel(item)}
          onPress={() => {
            if (!item.read) {
              markRead.mutate(item.id);
            }
          }}
          style={[styles.row, !item.read && styles.unread]}
        >
          <AppText>{notificationLabel(item)}</AppText>
          <AppText variant="muted">{item.createdAt}</AppText>
        </Pressable>
      ))}
      {!list.isLoading && (list.data ?? []).length === 0 ? (
        <AppText variant="muted">Aucune notification.</AppText>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: {
    paddingVertical: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
    gap: spacing.xs,
  },
  unread: {
    borderBottomColor: colors.brand,
  },
});
