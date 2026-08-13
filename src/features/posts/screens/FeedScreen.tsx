import { useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

import { useCategories } from '@/features/categories/hooks';
import { useNotifications } from '@/features/notifications/hooks';
import { PostCard } from '@/features/posts/components/PostCard';
import { usePosts, useTogglePostLike } from '@/features/posts/hooks';
import { useMe } from '@/features/users/hooks';
import { errorMessage } from '@/lib/error-message';
import { colors, spacing, tapMin } from '@/theme';
import { AppText } from '@/ui/AppText';
import { Avatar } from '@/ui/Avatar';
import { Chip } from '@/ui/Chip';
import { ErrorBanner } from '@/ui/ErrorBanner';
import { Screen } from '@/ui/Screen';

export function FeedScreen() {
  const router = useRouter();
  const me = useMe();
  const [category, setCategory] = useState<string | undefined>();
  const categories = useCategories();
  const posts = usePosts({ category, limit: 20 });
  const like = useTogglePostLike();
  const notifications = useNotifications();
  const unread = (notifications.data ?? []).some((item) => !item.read);

  const categoryNames = useMemo(() => {
    const map = new Map<string, string>();
    for (const item of categories.data ?? []) {
      map.set(item.id, item.name);
      map.set(item.slug, item.name);
    }
    return map;
  }, [categories.data]);

  return (
    <Screen scroll={false} tight>
      <View style={styles.top}>
        <View style={styles.brand}>
          <Avatar
            uri={me.data?.avatarUrl}
            size={40}
            label="Mon profil"
            onPress={() => router.push('/(app)/(tabs)/profile')}
            testID="feed-avatar"
          />
          <View style={styles.brandCopy}>
            <AppText accessibilityRole="header" variant="title" style={styles.heading}>
              Fil
            </AppText>
            <AppText variant="muted" style={styles.tagline}>
              Discussions de la communauté
            </AppText>
          </View>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Notifications"
          onPress={() => router.push('/(app)/notifications')}
          style={styles.bell}
          testID="button-Notifications"
        >
          <Ionicons name="notifications-outline" size={24} color={colors.ink} />
          {unread ? <View style={styles.dot} /> : null}
        </Pressable>
      </View>

      <ErrorBanner message={posts.error ? errorMessage(posts.error) : ''} />

      <View style={styles.filterBand}>
        <AppText variant="label" style={styles.filterLabel}>
          Thèmes
        </AppText>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.chips}>
            <Chip label="Tout" selected={!category} onPress={() => setCategory(undefined)} />
            {(categories.data ?? []).map((item) => (
              <Chip
                key={item.id}
                label={item.name}
                selected={category === item.slug}
                onPress={() => setCategory(item.slug)}
              />
            ))}
          </View>
        </ScrollView>
      </View>

      {posts.isLoading ? (
        <ActivityIndicator color={colors.brand} />
      ) : (
        <FlashList
          data={posts.data ?? []}
          estimatedItemSize={220}
          style={styles.list}
          contentContainerStyle={styles.listContent}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <PostCard
              post={item}
              categoryName={categoryNames.get(item.categoryId)}
              onPress={() => router.push(`/(app)/post/${item.id}`)}
              onLike={() => like.mutate({ id: item.id, liked: item.likedByMe })}
              onReport={() =>
                router.push({
                  pathname: '/(app)/report',
                  params: { targetType: 'post', targetId: item.id },
                })
              }
            />
          )}
          ListEmptyComponent={
            <AppText variant="muted">
              Rien à lire pour l’instant. Transmets une première idée.
            </AppText>
          }
        />
      )}

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Publier"
        onPress={() => router.push('/(app)/compose')}
        style={styles.fab}
        testID="button-Publier"
      >
        <Ionicons name="pencil" size={22} color={colors.brandFg} />
      </Pressable>
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    flexShrink: 1,
  },
  brandCopy: {
    flexShrink: 1,
  },
  heading: {
    marginBottom: 0,
  },
  tagline: {
    marginTop: 2,
  },
  bell: {
    minWidth: tapMin,
    minHeight: tapMin,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dot: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.brand,
  },
  filterBand: {
    marginBottom: spacing.md,
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
    gap: spacing.sm,
  },
  filterLabel: {
    marginBottom: 0,
  },
  chips: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingBottom: spacing.xs,
  },
  list: {
    flex: 1,
  },
  listContent: {
    paddingBottom: 88,
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.brand,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
