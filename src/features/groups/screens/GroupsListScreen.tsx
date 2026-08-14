import { useState } from 'react';
import { ActivityIndicator, StyleSheet } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { useRouter } from 'expo-router';

import { GroupCard } from '@/features/groups/components/GroupCard';
import { useGroups } from '@/features/groups/hooks';
import { errorMessage } from '@/lib/error-message';
import { spacing } from '@/theme';
import { AppText } from '@/ui/AppText';
import { Button } from '@/ui/Button';
import { ErrorBanner } from '@/ui/ErrorBanner';
import { PaginationBar } from '@/ui/PaginationBar';
import { Screen } from '@/ui/Screen';

const PAGE_SIZE = 10;

export function GroupsListScreen() {
  const router = useRouter();
  const [page, setPage] = useState(1);
  const groups = useGroups({ page, limit: PAGE_SIZE });
  const totalPages = groups.data?.totalPages ?? 0;

  return (
    <Screen
      scroll={false}
      tight
      showBack
      title="Groupes"
      subtitle="Rejoins un cercle ou crée le tien."
    >
      <ErrorBanner message={groups.error ? errorMessage(groups.error) : ''} />
      <Button label="Créer un groupe" onPress={() => router.push('/(app)/groups/create')} />

      {groups.isLoading ? (
        <ActivityIndicator />
      ) : (
        <FlashList
          data={groups.data?.items ?? []}
          estimatedItemSize={120}
          style={styles.list}
          keyExtractor={(item) => item.id}
          refreshing={groups.isRefetching}
          onRefresh={() => {
            void groups.refetch();
          }}
          testID="groups-list"
          renderItem={({ item }) => (
            <GroupCard
              group={item}
              onPress={() => router.push(`/(app)/groups/${item.id}`)}
            />
          )}
          ListEmptyComponent={
            <AppText variant="muted">Aucun groupe pour l’instant.</AppText>
          }
        />
      )}

      <PaginationBar
        page={page}
        totalPages={totalPages}
        isLoading={groups.isFetching}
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
