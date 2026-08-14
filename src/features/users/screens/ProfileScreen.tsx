import { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

import { useLogout } from '@/features/auth/hooks';
import { useSavedHeritageFigures } from '@/features/heritage/hooks';
import { useSavedLibraryBooks } from '@/features/library/hooks';
import { usePosts, useSavedPosts } from '@/features/posts/hooks';
import { ProfilePostRow } from '@/features/users/components/ProfilePostRow';
import { ProfileSavedBookRow } from '@/features/users/components/ProfileSavedBookRow';
import { ProfileSavedFigureRow } from '@/features/users/components/ProfileSavedFigureRow';
import { useMe } from '@/features/users/hooks';
import type { Profile } from '@/features/users/types';
import { errorMessage } from '@/lib/error-message';
import { colors, fonts, radius, spacing, tapMin } from '@/theme';
import { AppRefreshControl } from '@/ui/AppRefreshControl';
import { AppText } from '@/ui/AppText';
import { Avatar } from '@/ui/Avatar';
import { Chip } from '@/ui/Chip';
import { ErrorBanner } from '@/ui/ErrorBanner';
import { Screen } from '@/ui/Screen';
import { TextLink } from '@/ui/TextLink';

type ProfileTab = 'publications' | 'enregistres';
type SavedKind = 'discussions' | 'heros' | 'livres';

const SAVED_KINDS: { id: SavedKind; label: string }[] = [
  { id: 'discussions', label: 'Discussions' },
  { id: 'heros', label: 'Héros' },
  { id: 'livres', label: 'Livres' },
];

function roleBadge(role: Profile['role']): string {
  switch (role) {
    case 'ADMIN':
      return 'Admin';
    case 'MODERATOR':
      return 'Modérateur';
    case 'USER':
    case undefined:
      return 'Membre actif';
    default: {
      const _exhaustive: never = role;
      return _exhaustive;
    }
  }
}

export function ProfileScreen() {
  const router = useRouter();
  const me = useMe();
  const logout = useLogout();
  const [tab, setTab] = useState<ProfileTab>('publications');
  const [savedKind, setSavedKind] = useState<SavedKind>('discussions');
  const [settingsOpen, setSettingsOpen] = useState(false);

  const canModerate = me.data?.role === 'MODERATOR' || me.data?.role === 'ADMIN';
  const userId = me.data?.id ?? '';
  const savedEnabled = userId.length > 0 && tab === 'enregistres';

  const authored = usePosts(
    { authorId: userId, limit: 50 },
    { enabled: userId.length > 0 },
  );
  const savedPosts = useSavedPosts({ limit: 50 }, { enabled: savedEnabled });
  const savedFigures = useSavedHeritageFigures(
    { limit: 50 },
    { enabled: savedEnabled },
  );
  const savedBooks = useSavedLibraryBooks({ limit: 50 }, { enabled: savedEnabled });

  const myPosts = authored.data ?? [];
  const postsSaved = savedPosts.data ?? [];
  const figuresSaved = savedFigures.data?.items ?? [];
  const booksSaved = savedBooks.data?.items ?? [];
  const savedLoading =
    savedPosts.isLoading || savedFigures.isLoading || savedBooks.isLoading;
  const savedError = savedPosts.error || savedFigures.error || savedBooks.error;

  const savedKindEmpty = (() => {
    switch (savedKind) {
      case 'discussions':
        return postsSaved.length === 0;
      case 'heros':
        return figuresSaved.length === 0;
      case 'livres':
        return booksSaved.length === 0;
      default: {
        const _exhaustive: never = savedKind;
        return _exhaustive;
      }
    }
  })();

  const savedKindEmptyLabel = (() => {
    switch (savedKind) {
      case 'discussions':
        return 'Aucune discussion enregistrée.';
      case 'heros':
        return 'Aucun héros enregistré.';
      case 'livres':
        return 'Aucun livre enregistré.';
      default: {
        const _exhaustive: never = savedKind;
        return _exhaustive;
      }
    }
  })();


  const refreshing =
    me.isRefetching ||
    authored.isRefetching ||
    savedPosts.isRefetching ||
    savedFigures.isRefetching ||
    savedBooks.isRefetching;

  const onRefresh = () => {
    const tasks = [me.refetch(), authored.refetch()];
    if (tab === 'enregistres') {
      tasks.push(savedPosts.refetch(), savedFigures.refetch(), savedBooks.refetch());
    }
    void Promise.all(tasks);
  };

  if (me.isLoading) {
    return (
      <Screen tight>
        <ActivityIndicator color={colors.brand} />
      </Screen>
    );
  }

  return (
    <Screen scroll={false} tight>
      <View style={styles.topBar}>
        <View style={styles.topSpacer} />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Réglages"
          onPress={() => setSettingsOpen((open) => !open)}
          style={styles.settingsBtn}
          testID="profile-settings"
        >
          <Ionicons name="settings-outline" size={22} color={colors.gold} />
        </Pressable>
      </View>

      <ErrorBanner message={me.error ? errorMessage(me.error) : ''} />

      {settingsOpen ? (
        <View style={styles.settingsPanel}>
          <TextLink
            align="start"
            label="Appareils connectés"
            onPress={() => {
              setSettingsOpen(false);
              router.push('/(app)/sessions');
            }}
          />
          {canModerate ? (
            <TextLink
              align="start"
              label="Modération"
              onPress={() => {
                setSettingsOpen(false);
                router.push('/(app)/moderation');
              }}
            />
          ) : null}
          <TextLink align="start" label="Déconnexion" onPress={() => logout.mutate()} />
        </View>
      ) : null}

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <AppRefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            testID="profile-refresh"
          />
        }
      >
        <View style={styles.identity}>
          <Avatar uri={me.data?.avatarUrl} size={96} label="Ma photo de profil" />
          <AppText accessibilityRole="header" variant="display" style={styles.displayName}>
            {me.data?.username ?? 'Profil'}
          </AppText>
          <AppText variant="muted" style={styles.handle}>
            @{me.data?.username ?? 'membre'}
          </AppText>
          <View style={styles.badge}>
            <AppText style={styles.badgeText}>{roleBadge(me.data?.role)}</AppText>
          </View>
        </View>

        <View style={styles.stats}>
          <View style={styles.stat}>
            <AppText style={styles.statValue}>{myPosts.length}</AppText>
            <AppText variant="muted" style={styles.statLabel}>
              Publications
            </AppText>
          </View>
        </View>

        {me.data?.bio ? (
          <AppText style={styles.bio}>{me.data.bio}</AppText>
        ) : (
          <AppText variant="muted" style={styles.bio}>
            Présente-toi en quelques mots.
          </AppText>
        )}

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Éditer le profil"
          onPress={() => router.push('/(app)/edit-profile')}
          style={styles.editBtn}
          testID="button-Éditer le profil"
        >
          <AppText style={styles.editLabel}>Éditer le profil</AppText>
        </Pressable>

        <View style={styles.tabs}>
          {(
            [
              { id: 'publications', label: 'Publications' },
              { id: 'enregistres', label: 'Enregistrés' },
            ] as const
          ).map((item) => {
            const active = tab === item.id;
            return (
              <Pressable
                key={item.id}
                accessibilityRole="tab"
                accessibilityState={{ selected: active }}
                accessibilityLabel={item.label}
                onPress={() => setTab(item.id)}
                style={styles.tab}
                testID={`profile-tab-${item.id}`}
              >
                <AppText style={[styles.tabLabel, active && styles.tabLabelActive]}>
                  {item.label}
                </AppText>
                {active ? <View style={styles.tabUnderline} /> : <View style={styles.tabUnderlineGap} />}
              </Pressable>
            );
          })}
        </View>

        {tab === 'publications' ? (
          <>
            <ErrorBanner message={authored.error ? errorMessage(authored.error) : ''} />
            {authored.isLoading ? (
              <ActivityIndicator color={colors.brand} />
            ) : myPosts.length === 0 ? (
              <AppText variant="muted" style={styles.empty}>
                Tu n’as pas encore publié.
              </AppText>
            ) : (
              myPosts.map((item) => (
                <ProfilePostRow
                  key={item.id}
                  post={item}
                  onPress={() => router.push(`/(app)/post/${item.id}`)}
                />
              ))
            )}
          </>
        ) : (
          <>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.savedFilters}
              contentContainerStyle={styles.savedFiltersContent}
            >
              {SAVED_KINDS.map((kind) => (
                <Chip
                  key={kind.id}
                  label={kind.label}
                  selected={savedKind === kind.id}
                  onPress={() => setSavedKind(kind.id)}
                  tone="night"
                />
              ))}
            </ScrollView>

            <ErrorBanner message={savedError ? errorMessage(savedError) : ''} />
            {savedLoading ? (
              <ActivityIndicator color={colors.brand} />
            ) : savedKindEmpty ? (
              <AppText variant="muted" style={styles.empty} testID="profile-saved-empty">
                {savedKindEmptyLabel}
              </AppText>
            ) : (
              <>
                {savedKind === 'discussions' ? (
                  <View testID="profile-saved-posts">
                    {postsSaved.map((item) => (
                      <ProfilePostRow
                        key={item.id}
                        post={item}
                        onPress={() => router.push(`/(app)/post/${item.id}`)}
                      />
                    ))}
                  </View>
                ) : null}

                {savedKind === 'heros' ? (
                  <View testID="profile-saved-figures">
                    {figuresSaved.map((item) => (
                      <ProfileSavedFigureRow
                        key={item.id}
                        figure={item}
                        onPress={() => router.push(`/(app)/heritage/${item.id}`)}
                      />
                    ))}
                  </View>
                ) : null}

                {savedKind === 'livres' ? (
                  <View testID="profile-saved-books">
                    {booksSaved.map((item) => (
                      <ProfileSavedBookRow
                        key={item.id}
                        book={item}
                        onPress={() => router.push(`/(app)/library/${item.id}`)}
                      />
                    ))}
                  </View>
                ) : null}
              </>
            )}
          </>
        )}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    marginBottom: spacing.sm,
  },
  topSpacer: {
    flex: 1,
  },
  settingsBtn: {
    width: tapMin,
    height: tapMin,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingsPanel: {
    backgroundColor: colors.card,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.line,
    padding: spacing.lg,
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: spacing.xxl,
  },
  identity: {
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  displayName: {
    marginBottom: 0,
    marginTop: spacing.sm,
    fontSize: 28,
    lineHeight: 34,
    textAlign: 'center',
  },
  handle: {
    textAlign: 'center',
  },
  badge: {
    marginTop: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.full,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.line,
  },
  badgeText: {
    color: colors.ink,
    fontFamily: fonts.sansMedium,
    fontSize: 12,
  },
  stats: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  stat: {
    alignItems: 'center',
    minWidth: 100,
  },
  statValue: {
    color: colors.ink,
    fontFamily: fonts.sansBold,
    fontSize: 18,
  },
  statLabel: {
    fontSize: 12,
  },
  bio: {
    textAlign: 'center',
    marginBottom: spacing.lg,
    color: colors.muted,
    lineHeight: 22,
  },
  editBtn: {
    alignSelf: 'stretch',
    minHeight: tapMin,
    borderRadius: radius.full,
    borderWidth: 1.5,
    borderColor: colors.gold,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xl,
  },
  editLabel: {
    color: colors.gold,
    fontFamily: fonts.sansSemi,
    fontSize: 15,
  },
  tabs: {
    flexDirection: 'row',
    gap: spacing.lg,
    marginBottom: spacing.md,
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
  savedFilters: {
    flexGrow: 0,
    marginBottom: spacing.md,
  },
  savedFiltersContent: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingVertical: spacing.xs,
  },
  empty: {
    marginTop: spacing.md,
    textAlign: 'center',
  },
});
