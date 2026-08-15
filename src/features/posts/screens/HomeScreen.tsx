import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { categoryRoots } from '@/features/categories/api';
import { useCategories } from '@/features/categories/hooks';
import { useHeritageFigures } from '@/features/heritage/hooks';
import { useLibraryBooks } from '@/features/library/hooks';
import { useNotifications } from '@/features/notifications/hooks';
import { usePosts } from '@/features/posts/hooks';
import { useMe } from '@/features/users/hooks';
import { dailyFeaturedSlot, pickDailyIndex } from '@/lib/daily-featured';
import { errorMessage } from '@/lib/error-message';
import { colors, fonts, radius, spacing, tapMin } from '@/theme';
import { AppText } from '@/ui/AppText';
import { Avatar } from '@/ui/Avatar';
import { Chip } from '@/ui/Chip';
import { ErrorBanner } from '@/ui/ErrorBanner';
import { Screen } from '@/ui/Screen';

type HomeLink = {
  id: string;
  label: string;
  hint: string;
  icon: keyof typeof Ionicons.glyphMap;
  href: string;
};

function preferWithMedia<T>(items: T[], hasMedia: (item: T) => boolean): T[] {
  const withMedia = items.filter(hasMedia);
  return withMedia.length > 0 ? withMedia : items;
}

const LINKS: HomeLink[] = [
  {
    id: 'discussions',
    label: 'Discussions',
    hint: 'Le fil chronologique',
    icon: 'chatbubbles-outline',
    href: '/(app)/discussions',
  },
  {
    id: 'explorer',
    label: 'Explorer',
    hint: 'Discussions, histoire et livres',
    icon: 'compass-outline',
    href: '/(app)/(tabs)/savoir',
  },
];

export function HomeScreen() {
  const router = useRouter();
  const me = useMe();
  const notifications = useNotifications();
  const categories = useCategories();
  const figures = useHeritageFigures({ limit: 50 });
  const books = useLibraryBooks({ limit: 50 });
  const posts = usePosts({ limit: 20 });

  const unreadCount = (notifications.data ?? []).filter((item) => !item.read).length;
  const greetingName = me.data?.username ?? '';
  const axes = categoryRoots(categories.data ?? []).slice(0, 4);
  const slot = dailyFeaturedSlot();

  const featured = (() => {
    switch (slot) {
      case 'figure': {
        const items = preferWithMedia(
          figures.data?.items ?? [],
          (item) => Boolean(item.imageUrl),
        );
        const item = items[pickDailyIndex(items.length)];
        if (!item) return null;
        return {
          kindLabel: 'Héros',
          title: item.name,
          body: item.body,
          imageUrl: item.imageUrl,
          imageLabel: `Portrait de ${item.name}`,
          imageFit: 'contain' as const,
          imagePosition: 'center' as const,
          cta: 'Découvrir',
          onPress: () => router.push(`/(app)/heritage/${item.id}`),
          testID: `home-featured-figure-${item.id}`,
        };
      }
      case 'book': {
        const items = preferWithMedia(
          books.data?.items ?? [],
          (item) => Boolean(item.coverUrl),
        );
        const item = items[pickDailyIndex(items.length)];
        if (!item) return null;
        return {
          kindLabel: 'Lecture',
          title: item.title,
          body: item.summary,
          imageUrl: item.coverUrl,
          imageLabel: `Couverture de ${item.title}`,
          imageFit: 'contain' as const,
          imagePosition: 'center' as const,
          cta: 'Lire',
          onPress: () => router.push(`/(app)/library/${item.id}`),
          testID: `home-featured-book-${item.id}`,
        };
      }
      case 'post': {
        const items = posts.data ?? [];
        const item = items[pickDailyIndex(items.length)];
        if (!item) return null;
        return {
          kindLabel: 'Discussion',
          title: item.body,
          body: item.username ? `Par ${item.username}` : 'Discussion de la communauté',
          imageUrl: item.imageUrl,
          imageLabel: 'Image de la discussion',
          imageFit: 'cover' as const,
          imagePosition: 'center' as const,
          cta: 'En parler',
          onPress: () => router.push(`/(app)/post/${item.id}`),
          testID: `home-featured-post-${item.id}`,
        };
      }
      default: {
        const _exhaustive: never = slot;
        return _exhaustive;
      }
    }
  })();

  const featuredLoading =
    (slot === 'figure' && figures.isLoading) ||
    (slot === 'book' && books.isLoading) ||
    (slot === 'post' && posts.isLoading);

  const featuredError =
    (slot === 'figure' && figures.error) ||
    (slot === 'book' && books.error) ||
    (slot === 'post' && posts.error);

  const refreshing =
    me.isRefetching ||
    notifications.isRefetching ||
    categories.isRefetching ||
    figures.isRefetching ||
    books.isRefetching ||
    posts.isRefetching;

  const onRefresh = () => {
    void Promise.all([
      me.refetch(),
      notifications.refetch(),
      categories.refetch(),
      figures.refetch(),
      books.refetch(),
      posts.refetch(),
    ]);
  };

  return (
    <Screen
      tight
      refreshing={refreshing}
      onRefresh={onRefresh}
      refreshTestID="home-refresh"
    >
      <View style={styles.top}>
        <View style={styles.topLeft}>
          <Avatar
            uri={me.data?.avatarUrl}
            size={40}
            label="Mon profil"
            onPress={() => router.push('/(app)/(tabs)/profile')}
            testID="feed-avatar"
          />
          <AppText
            accessibilityRole="header"
            variant="label"
            style={styles.greeting}
            numberOfLines={1}
          >
            {greetingName ? `Bonjour, ${greetingName}` : 'Bonjour'}
          </AppText>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Notifications"
          onPress={() => router.push('/(app)/notifications')}
          style={styles.iconBtn}
          testID="button-Notifications"
        >
          <Ionicons name="notifications" size={22} color={colors.gold} />
          {unreadCount > 0 ? (
            <View style={styles.badge}>
              <AppText style={styles.badgeText}>{unreadCount > 9 ? '9+' : unreadCount}</AppText>
            </View>
          ) : null}
        </Pressable>
      </View>

      {axes.length > 0 ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.axesScroll}
          contentContainerStyle={styles.axesRow}
        >
          {axes.map((axis) => (
            <Chip
              key={axis.id}
              label={axis.name}
              tone="night"
              onPress={() =>
                router.push({
                  pathname: '/(app)/discussions',
                  params: { category: axis.slug },
                })
              }
              testID={`home-axis-${axis.slug}`}
            />
          ))}
        </ScrollView>
      ) : null}

      <AppText variant="muted" style={styles.eyebrow}>
        Aujourd’hui
      </AppText>

      <ErrorBanner message={featuredError ? errorMessage(featuredError) : ''} />

      {featuredLoading ? (
        <ActivityIndicator color={colors.brand} style={styles.loader} />
      ) : featured ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${featured.kindLabel} : ${featured.title}`}
          onPress={featured.onPress}
          style={styles.featured}
          testID={featured.testID}
        >
          {featured.imageUrl ? (
            <View
              style={[
                styles.featuredImageWrap,
                featured.imageFit === 'contain' && styles.featuredImageWrapContained,
              ]}
            >
              <Image
                source={{ uri: featured.imageUrl }}
                style={styles.featuredImage}
                contentFit={featured.imageFit}
                contentPosition={featured.imagePosition}
                recyclingKey={featured.imageUrl}
                accessibilityLabel={featured.imageLabel}
                accessibilityIgnoresInvertColors
              />
            </View>
          ) : null}
          <View style={styles.featuredCopy}>
            <AppText style={styles.featuredKind}>{featured.kindLabel}</AppText>
            <AppText variant="display" style={styles.featuredTitle} numberOfLines={2}>
              {featured.title}
            </AppText>
            <AppText variant="muted" style={styles.featuredBody} numberOfLines={2}>
              {featured.body}
            </AppText>
            <View style={styles.featuredCta}>
              <AppText style={styles.featuredCtaLabel}>{featured.cta}</AppText>
              <Ionicons name="arrow-forward" size={16} color={colors.brandFg} />
            </View>
          </View>
        </Pressable>
      ) : (
        <AppText variant="muted" style={styles.emptyFeatured}>
          Rien à découvrir pour l’instant.
        </AppText>
      )}

      <AppText variant="muted" style={styles.linksEyebrow}>
        Continuer
      </AppText>

      <View style={styles.links}>
        {LINKS.map((link) => (
          <Pressable
            key={link.id}
            accessibilityRole="button"
            accessibilityLabel={link.label}
            onPress={() => router.push(link.href as never)}
            style={styles.linkRow}
            testID={`home-link-${link.id}`}
          >
            <View style={styles.linkIcon}>
              <Ionicons name={link.icon} size={20} color={colors.gold} />
            </View>
            <View style={styles.linkCopy}>
              <AppText variant="label" style={styles.linkLabel}>
                {link.label}
              </AppText>
              <AppText variant="muted" style={styles.linkHint}>
                {link.hint}
              </AppText>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.gold} />
          </Pressable>
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  topLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minWidth: 0,
  },
  greeting: {
    flex: 1,
    marginBottom: 0,
    fontSize: 18,
    fontFamily: fonts.sansSemi,
    color: colors.ink,
  },
  iconBtn: {
    minWidth: tapMin,
    minHeight: tapMin,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    top: 6,
    right: 4,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    paddingHorizontal: 4,
    backgroundColor: colors.danger,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    color: colors.ink,
    fontSize: 10,
    fontFamily: fonts.sansBold,
    lineHeight: 12,
  },
  axesScroll: {
    flexGrow: 0,
    marginBottom: spacing.md,
  },
  axesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.xs,
  },
  eyebrow: {
    marginBottom: spacing.sm,
    textTransform: 'uppercase',
    letterSpacing: 1,
    fontSize: 12,
  },
  loader: {
    marginVertical: spacing.md,
  },
  featured: {
    backgroundColor: colors.card,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.gold,
    marginBottom: spacing.lg,
    overflow: 'hidden',
  },
  featuredImageWrap: {
    width: '100%',
    height: 210,
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  featuredImageWrapContained: {
    height: 240,
    backgroundColor: '#0A0A0A',
  },
  featuredImage: {
    width: '100%',
    height: '100%',
  },
  featuredCopy: {
    padding: spacing.lg,
    gap: spacing.sm,
  },
  featuredKind: {
    color: colors.gold,
    fontFamily: fonts.sansSemi,
    fontSize: 12,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  featuredTitle: {
    marginBottom: 0,
    fontSize: 26,
    lineHeight: 32,
  },
  featuredBody: {
    lineHeight: 22,
    fontSize: 15,
  },
  featuredCta: {
    alignSelf: 'flex-start',
    marginTop: spacing.xs,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.gold,
    borderRadius: radius.full,
    paddingHorizontal: spacing.lg,
    minHeight: 44,
  },
  featuredCtaLabel: {
    color: colors.brandFg,
    fontFamily: fonts.sansSemi,
    fontSize: 14,
  },
  emptyFeatured: {
    marginBottom: spacing.lg,
  },
  linksEyebrow: {
    marginBottom: spacing.sm,
    textTransform: 'uppercase',
    letterSpacing: 1,
    fontSize: 12,
  },
  links: {
    gap: spacing.sm,
  },
  linkRow: {
    minHeight: tapMin,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.card,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.line,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  linkIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: `${colors.gold}22`,
  },
  linkCopy: {
    flex: 1,
    gap: 2,
  },
  linkLabel: {
    marginBottom: 0,
  },
  linkHint: {
    fontSize: 12,
  },
});
