import { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';

import { useCategories } from '@/features/categories/hooks';
import { DiscussionCard } from '@/features/posts/components/DiscussionCard';
import { usePosts, useTogglePostLike } from '@/features/posts/hooks';
import { errorMessage } from '@/lib/error-message';
import { colors, fonts, radius, spacing, tapMin } from '@/theme';
import { AppText } from '@/ui/AppText';
import { Chip } from '@/ui/Chip';
import { ErrorBanner } from '@/ui/ErrorBanner';
import { Screen } from '@/ui/Screen';

export function FeedScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ category?: string | string[] }>();
  const [category, setCategory] = useState<string | undefined>();
  const [query, setQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const categories = useCategories({ roots: true });
  const posts = usePosts({ category, limit: 20 });
  const like = useTogglePostLike();

  useEffect(() => {
    const raw = params.category;
    const value = Array.isArray(raw) ? raw[0] : raw;
    if (value) setCategory(value);
  }, [params.category]);

  const filteredPosts = useMemo(() => {
    const list = posts.data ?? [];
    const q = query.trim().toLowerCase();
    if (!q) return list;
    return list.filter((item) => {
      const author = (item.username ?? '').toLowerCase();
      return item.body.toLowerCase().includes(q) || author.includes(q);
    });
  }, [posts.data, query]);

  const axes = (categories.data ?? []).slice(0, 4);

  const refreshing = posts.isRefetching || categories.isRefetching;

  const onRefresh = () => {
    void Promise.all([posts.refetch(), categories.refetch()]);
  };

  const header = (
    <View style={styles.headerBlock}>
      <View style={styles.toolbar}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={searchOpen ? 'Fermer la recherche' : 'Rechercher dans le fil'}
          onPress={() => {
            setSearchOpen((open) => !open);
            if (searchOpen) setQuery('');
          }}
          style={styles.iconBtn}
          testID="feed-search-toggle"
        >
          <Ionicons
            name={searchOpen ? 'close-outline' : 'search-outline'}
            size={22}
            color={colors.gold}
          />
        </Pressable>
      </View>

      {searchOpen ? (
        <View style={styles.search}>
          <Ionicons name="search-outline" size={18} color={colors.muted} />
          <TextInput
            accessibilityLabel="Rechercher dans le fil"
            placeholder="Dans le fil…"
            placeholderTextColor={colors.muted}
            value={query}
            onChangeText={setQuery}
            style={styles.searchInput}
            testID="feed-search"
            autoFocus
            autoCorrect={false}
            returnKeyType="search"
          />
        </View>
      ) : null}

      <ErrorBanner message={posts.error ? errorMessage(posts.error) : ''} />

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.axesScroll}
        contentContainerStyle={styles.axesRow}
      >
        <Chip
          label="Tout"
          selected={!category}
          onPress={() => setCategory(undefined)}
          tone="night"
        />
        {axes.map((item) => (
          <Chip
            key={item.id}
            label={item.name}
            selected={category === item.slug}
            onPress={() => setCategory(category === item.slug ? undefined : item.slug)}
            tone="night"
          />
        ))}
      </ScrollView>
    </View>
  );

  return (
    <Screen scroll={false} tight showBack title="Discussions" titleVariant="display">
      <FlashList
        data={posts.isLoading ? [] : filteredPosts}
        estimatedItemSize={200}
        style={styles.list}
        contentContainerStyle={styles.listContent}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={header}
        testID="feed-list"
        refreshing={refreshing}
        onRefresh={onRefresh}
        renderItem={({ item }) => (
          <DiscussionCard
            post={item}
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
          posts.isLoading ? (
            <ActivityIndicator color={colors.brand} />
          ) : (
            <AppText variant="muted">
              Rien à lire pour l’instant. Transmets une première idée.
            </AppText>
          )
        }
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  headerBlock: {
    marginBottom: spacing.md,
  },
  toolbar: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginBottom: spacing.sm,
  },
  iconBtn: {
    minWidth: tapMin,
    minHeight: tapMin,
    alignItems: 'center',
    justifyContent: 'center',
  },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.card,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.line,
    paddingHorizontal: spacing.md,
    minHeight: 44,
    marginBottom: spacing.md,
  },
  searchInput: {
    flex: 1,
    color: colors.ink,
    fontFamily: fonts.sans,
    fontSize: 15,
    paddingVertical: spacing.sm,
  },
  axesScroll: {
    flexGrow: 0,
    marginBottom: spacing.sm,
  },
  axesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.xs,
  },
  list: {
    flex: 1,
  },
  listContent: {
    paddingBottom: spacing.xl,
  },
});
