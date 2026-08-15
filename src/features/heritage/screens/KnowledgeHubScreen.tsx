import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

import { categoryChildren, categoryRoots } from '@/features/categories/api';
import { useCategories } from '@/features/categories/hooks';
import { useHeritageFigures, useToggleHeritageSave } from '@/features/heritage/hooks';
import { useLibraryBooks, useToggleLibrarySave } from '@/features/library/hooks';
import { errorMessage } from '@/lib/error-message';
import { categoryTints, colors, fonts, radius, spacing, tapMin } from '@/theme';
import { AppRefreshControl } from '@/ui/AppRefreshControl';
import { AppText } from '@/ui/AppText';
import { ErrorBanner } from '@/ui/ErrorBanner';
import { Screen } from '@/ui/Screen';

type ExploreTab = 'discussions' | 'histoire' | 'livre';

const TABS: { id: ExploreTab; label: string }[] = [
  { id: 'discussions', label: 'Discussions' },
  { id: 'histoire', label: 'Histoire' },
  { id: 'livre', label: 'Livre' },
];

const SUBJECT_ICONS = [
  'book-outline',
  'chatbubbles-outline',
  'school-outline',
  'color-palette-outline',
] as const;

export function KnowledgeHubScreen() {
  const router = useRouter();
  const [tab, setTab] = useState<ExploreTab>('discussions');
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [axisId, setAxisId] = useState<string | undefined>();

  const categories = useCategories();
  const books = useLibraryBooks({ limit: 10 });
  const figures = useHeritageFigures({ limit: 10 });
  const toggleBookSave = useToggleLibrarySave();
  const toggleFigureSave = useToggleHeritageSave();

  const q = query.trim().toLowerCase();

  const roots = useMemo(() => {
    const list = categoryRoots(categories.data ?? []).slice(0, 4);
    if (!q) return list;
    return list.filter((item) => item.name.toLowerCase().includes(q));
  }, [categories.data, q]);

  const leaves = useMemo(() => {
    if (!axisId) return [];
    const list = categoryChildren(categories.data ?? [], axisId);
    if (!q) return list;
    return list.filter((item) => item.name.toLowerCase().includes(q));
  }, [categories.data, axisId, q]);

  const selectedAxis = useMemo(
    () => (categories.data ?? []).find((item) => item.id === axisId),
    [categories.data, axisId],
  );

  const featuredBooks = useMemo(() => {
    const list = books.data?.items ?? [];
    if (!q) return list;
    return list.filter(
      (item) =>
        item.title.toLowerCase().includes(q) || item.authorName.toLowerCase().includes(q),
    );
  }, [books.data?.items, q]);

  const featuredFigures = useMemo(() => {
    const list = figures.data?.items ?? [];
    if (!q) return list;
    return list.filter((item) => item.name.toLowerCase().includes(q));
  }, [figures.data?.items, q]);

  const loading =
    (tab === 'discussions' && categories.isLoading) ||
    (tab === 'livre' && books.isLoading) ||
    (tab === 'histoire' && figures.isLoading);

  const error =
    (tab === 'discussions' && categories.error) ||
    (tab === 'livre' && books.error) ||
    (tab === 'histoire' && figures.error);

  const refreshing =
    categories.isRefetching || books.isRefetching || figures.isRefetching;

  const onRefresh = () => {
    void Promise.all([categories.refetch(), books.refetch(), figures.refetch()]);
  };

  return (
    <Screen scroll={false} tight>
      <View style={styles.topBar}>
        <View style={styles.topSpacer} />
        <AppText accessibilityRole="header" variant="display" style={styles.title}>
          Explorer
        </AppText>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={searchOpen ? 'Fermer la recherche' : 'Rechercher'}
          onPress={() => {
            setSearchOpen((open) => !open);
            if (searchOpen) setQuery('');
          }}
          style={styles.searchBtn}
          testID="explore-search-toggle"
        >
          <Ionicons name="search-outline" size={22} color={colors.gold} />
        </Pressable>
      </View>

      {searchOpen ? (
        <View style={styles.searchField}>
          <Ionicons name="search-outline" size={18} color={colors.muted} />
          <TextInput
            accessibilityLabel="Rechercher dans Explorer"
            placeholder="Rechercher…"
            placeholderTextColor={colors.muted}
            value={query}
            onChangeText={setQuery}
            style={styles.searchInput}
            testID="explore-search"
            autoFocus
          />
        </View>
      ) : null}

      <View style={styles.tabs}>
        {TABS.map((item) => {
          const active = tab === item.id;
          return (
            <Pressable
              key={item.id}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              accessibilityLabel={item.label}
              onPress={() => {
                setTab(item.id);
                if (item.id !== 'discussions') setAxisId(undefined);
              }}
              style={styles.tab}
              testID={`explore-tab-${item.id}`}
            >
              <AppText style={[styles.tabLabel, active && styles.tabLabelActive]}>
                {item.label}
              </AppText>
              {active ? <View style={styles.tabUnderline} /> : <View style={styles.tabUnderlineGap} />}
            </Pressable>
          );
        })}
      </View>

      <ErrorBanner message={error ? errorMessage(error) : ''} />

      {loading && !refreshing ? (
        <ActivityIndicator color={colors.brand} style={styles.loader} />
      ) : null}

      {!loading || refreshing ? (
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          refreshControl={
            <AppRefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              testID="explore-refresh"
            />
          }
        >
          {tab === 'discussions' ? (
            <View>
              <AppText variant="muted" style={styles.sectionLabel}>
                {selectedAxis ? selectedAxis.name : 'Discussions par thème'}
              </AppText>
              {selectedAxis ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Retour aux axes"
                  onPress={() => setAxisId(undefined)}
                  style={styles.backAxes}
                  testID="explore-back-axes"
                >
                  <Ionicons name="chevron-back" size={18} color={colors.gold} />
                  <AppText variant="gold">Tous les axes</AppText>
                </Pressable>
              ) : null}

              {!selectedAxis && roots.length === 0 ? (
                <AppText variant="muted">Aucun thème pour l’instant.</AppText>
              ) : null}

              {!selectedAxis
                ? roots.map((item, index) => {
                    const tint = categoryTints[index % categoryTints.length];
                    const icon = SUBJECT_ICONS[index % SUBJECT_ICONS.length];
                    return (
                      <Pressable
                        key={item.id}
                        accessibilityRole="button"
                        accessibilityLabel={item.name}
                        onPress={() => setAxisId(item.id)}
                        style={styles.subjectRow}
                        testID={`explore-subject-${item.slug}`}
                      >
                        <View style={[styles.subjectThumb, { backgroundColor: `${tint}33` }]}>
                          <Ionicons
                            name={icon as keyof typeof Ionicons.glyphMap}
                            size={22}
                            color={tint}
                          />
                        </View>
                        <View style={styles.subjectCopy}>
                          <AppText style={styles.subjectTitle} numberOfLines={2}>
                            {item.name}
                          </AppText>
                          <AppText variant="muted" style={styles.subjectMeta}>
                            Voir les sous-thèmes
                          </AppText>
                        </View>
                        <Ionicons name="chevron-forward" size={18} color={colors.gold} />
                      </Pressable>
                    );
                  })
                : null}

              {selectedAxis ? (
                <View>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Toutes les discussions ${selectedAxis.name}`}
                    onPress={() =>
                      router.push({
                        pathname: '/(app)/discussions',
                        params: { category: selectedAxis.slug },
                      })
                    }
                    style={styles.subjectRow}
                    testID={`explore-axis-all-${selectedAxis.slug}`}
                  >
                    <View style={[styles.subjectThumb, { backgroundColor: `${colors.gold}22` }]}>
                      <Ionicons name="chatbubbles-outline" size={22} color={colors.gold} />
                    </View>
                    <View style={styles.subjectCopy}>
                      <AppText style={styles.subjectTitle}>Toutes les discussions</AppText>
                      <AppText variant="muted" style={styles.subjectMeta}>
                        Filtrer le fil par cet axe
                      </AppText>
                    </View>
                    <Ionicons name="chevron-forward" size={18} color={colors.gold} />
                  </Pressable>
                  {leaves.map((item, index) => {
                    const tint = categoryTints[index % categoryTints.length];
                    return (
                      <Pressable
                        key={item.id}
                        accessibilityRole="button"
                        accessibilityLabel={item.name}
                        onPress={() =>
                          router.push({
                            pathname: '/(app)/discussions',
                            params: { category: item.slug },
                          })
                        }
                        style={styles.subjectRow}
                        testID={`explore-subject-${item.slug}`}
                      >
                        <View style={[styles.subjectThumb, { backgroundColor: `${tint}33` }]}>
                          <Ionicons name="pricetag-outline" size={22} color={tint} />
                        </View>
                        <View style={styles.subjectCopy}>
                          <AppText style={styles.subjectTitle} numberOfLines={2}>
                            {item.name}
                          </AppText>
                          <AppText variant="muted" style={styles.subjectMeta}>
                            Sous-thématique
                          </AppText>
                        </View>
                        <Ionicons name="chevron-forward" size={18} color={colors.gold} />
                      </Pressable>
                    );
                  })}
                </View>
              ) : null}
            </View>
          ) : null}

          {tab === 'histoire' ? (
            <View>
              <View style={styles.sectionHead}>
                <AppText variant="muted" style={styles.sectionLabelInline}>
                  Histoire
                </AppText>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Voir toutes les figures"
                  onPress={() => router.push('/(app)/heritage')}
                  testID="hub-heritage"
                >
                  <AppText variant="gold">Voir tout</AppText>
                </Pressable>
              </View>

              {featuredFigures.length === 0 ? (
                <AppText variant="muted">Aucune figure pour l’instant.</AppText>
              ) : (
                featuredFigures.map((figure) => (
                  <View key={figure.id} style={styles.resourceCard}>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={figure.name}
                      onPress={() => router.push(`/(app)/heritage/${figure.id}`)}
                      style={styles.resourceMain}
                      testID={`explore-figure-${figure.id}`}
                    >
                      {figure.imageUrl ? (
                        <Image
                          source={{ uri: figure.imageUrl }}
                          style={styles.cover}
                          contentFit="contain"
                          recyclingKey={figure.id}
                        />
                      ) : (
                        <View style={[styles.cover, styles.coverFallback]}>
                          <Ionicons name="person-outline" size={28} color={colors.gold} />
                        </View>
                      )}
                      <View style={styles.resourceCopy}>
                        <AppText style={styles.resourceTitle} numberOfLines={2}>
                          {figure.name}
                        </AppText>
                        <AppText variant="muted" numberOfLines={2}>
                          {figure.body}
                        </AppText>
                      </View>
                    </Pressable>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={
                        figure.savedByMe ? 'Retirer des enregistrés' : 'Enregistrer'
                      }
                      hitSlop={12}
                      onPress={() =>
                        toggleFigureSave.mutate({ id: figure.id, saved: figure.savedByMe })
                      }
                      style={styles.bookmarkBtn}
                      testID={`explore-figure-save-${figure.id}`}
                    >
                      <Ionicons
                        name={figure.savedByMe ? 'bookmark' : 'bookmark-outline'}
                        size={20}
                        color={colors.gold}
                      />
                    </Pressable>
                  </View>
                ))
              )}
            </View>
          ) : null}

          {tab === 'livre' ? (
            <View>
              <View style={styles.sectionHead}>
                <AppText variant="muted" style={styles.sectionLabelInline}>
                  Livre
                </AppText>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Voir toute la bibliothèque"
                  onPress={() => router.push('/(app)/library')}
                  testID="hub-library"
                >
                  <AppText variant="gold">Voir tout</AppText>
                </Pressable>
              </View>

              {featuredBooks.length === 0 ? (
                <AppText variant="muted">Aucun livre pour l’instant.</AppText>
              ) : (
                featuredBooks.map((book) => (
                  <View key={book.id} style={styles.resourceCard}>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={book.title}
                      onPress={() => router.push(`/(app)/library/${book.id}`)}
                      style={styles.resourceMain}
                      testID={`explore-book-${book.id}`}
                    >
                      {book.coverUrl ? (
                        <Image
                          source={{ uri: book.coverUrl }}
                          style={styles.cover}
                          contentFit="contain"
                          recyclingKey={book.id}
                        />
                      ) : (
                        <View style={[styles.cover, styles.coverFallback]}>
                          <Ionicons name="book-outline" size={28} color={colors.gold} />
                        </View>
                      )}
                      <View style={styles.resourceCopy}>
                        <AppText style={styles.resourceTitle} numberOfLines={3}>
                          {book.title}
                        </AppText>
                        <AppText variant="muted" numberOfLines={1}>
                          {book.authorName}
                        </AppText>
                      </View>
                    </Pressable>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={
                        book.savedByMe ? 'Retirer des enregistrés' : 'Enregistrer'
                      }
                      hitSlop={12}
                      onPress={() =>
                        toggleBookSave.mutate({ id: book.id, saved: book.savedByMe })
                      }
                      style={styles.bookmarkBtn}
                      testID={`explore-book-save-${book.id}`}
                    >
                      <Ionicons
                        name={book.savedByMe ? 'bookmark' : 'bookmark-outline'}
                        size={20}
                        color={colors.gold}
                      />
                    </Pressable>
                  </View>
                ))
              )}
            </View>
          ) : null}
        </ScrollView>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  topSpacer: {
    width: tapMin,
  },
  title: {
    flex: 1,
    textAlign: 'center',
    marginBottom: 0,
    fontSize: 28,
    lineHeight: 34,
    color: colors.ink,
  },
  searchBtn: {
    width: tapMin,
    height: tapMin,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchField: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.card,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.line,
    paddingHorizontal: spacing.lg,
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
  tabs: {
    flexDirection: 'row',
    gap: spacing.lg,
    marginBottom: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  tab: {
    paddingBottom: spacing.sm,
    minHeight: tapMin - 8,
    justifyContent: 'flex-end',
  },
  tabLabel: {
    fontFamily: fonts.sansMedium,
    fontSize: 15,
    color: colors.muted,
  },
  tabLabelActive: {
    color: colors.gold,
    fontFamily: fonts.sansSemi,
  },
  tabUnderline: {
    marginTop: spacing.sm,
    height: 3,
    borderRadius: 2,
    backgroundColor: colors.gold,
  },
  tabUnderlineGap: {
    marginTop: spacing.sm,
    height: 3,
  },
  loader: {
    marginTop: spacing.xl,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: spacing.xxl,
  },
  sectionLabel: {
    marginBottom: spacing.md,
    fontSize: 13,
  },
  sectionLabelInline: {
    marginBottom: 0,
    fontSize: 13,
  },
  sectionHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  subjectRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.line,
    minHeight: tapMin + 8,
  },
  subjectThumb: {
    width: 56,
    height: 56,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  subjectCopy: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  subjectTitle: {
    fontFamily: fonts.serif,
    fontSize: 17,
    lineHeight: 22,
    color: colors.ink,
  },
  subjectMeta: {
    fontSize: 12,
  },
  backAxes: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    minHeight: tapMin - 8,
    marginBottom: spacing.sm,
  },
  resourceCard: {
    position: 'relative',
    backgroundColor: colors.card,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.line,
    marginBottom: spacing.md,
    minHeight: 120,
    overflow: 'hidden',
  },
  resourceMain: {
    flexDirection: 'row',
    gap: spacing.md,
    padding: spacing.md,
    paddingRight: spacing.xxl,
    minHeight: 120,
  },
  cover: {
    width: 72,
    height: 108,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
  },
  coverFallback: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.line,
  },
  resourceCopy: {
    flex: 1,
    minWidth: 0,
    justifyContent: 'space-between',
  },
  resourceTitle: {
    fontFamily: fonts.serif,
    fontSize: 18,
    lineHeight: 24,
    color: colors.ink,
  },
  bookmarkBtn: {
    position: 'absolute',
    right: spacing.sm,
    bottom: spacing.sm,
    minWidth: tapMin,
    minHeight: tapMin,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
});
