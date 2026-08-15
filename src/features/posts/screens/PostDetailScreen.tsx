import { useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
  type TextInput as TextInputType,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';

import { useCategories } from '@/features/categories/hooks';
import type { Comment } from '@/features/comments/api';
import {
  useComments,
  useCreateComment,
  useToggleCommentLike,
} from '@/features/comments/hooks';
import { DebateCommentRow } from '@/features/posts/components/DebateCommentRow';
import { usePost, useTogglePostLike, useTogglePostSave } from '@/features/posts/hooks';
import { useMe } from '@/features/users/hooks';
import { errorMessage } from '@/lib/error-message';
import { colors, fonts, radius, spacing, tapMin } from '@/theme';
import { AppRefreshControl } from '@/ui/AppRefreshControl';
import { AppText } from '@/ui/AppText';
import { Avatar } from '@/ui/Avatar';
import { BleedImage } from '@/ui/BleedImage';
import { ErrorBanner } from '@/ui/ErrorBanner';
import { Screen } from '@/ui/Screen';

type SortTab = 'populaires' | 'recents';

export function PostDetailScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const inputRef = useRef<TextInputType>(null);
  const { id } = useLocalSearchParams<{ id: string }>();
  const postId = typeof id === 'string' ? id : '';

  const post = usePost(postId);
  const me = useMe();
  const categories = useCategories();
  const comments = useComments(postId);
  const createComment = useCreateComment(postId);
  const likeComment = useToggleCommentLike(postId);
  const like = useTogglePostLike();
  const save = useTogglePostSave();

  const [body, setBody] = useState('');
  const [sort, setSort] = useState<SortTab>('populaires');
  const [menuOpen, setMenuOpen] = useState(false);
  const [replyToId, setReplyToId] = useState<string | undefined>();
  const [expandedReplies, setExpandedReplies] = useState<Record<string, boolean>>({});

  const categoryName = useMemo(() => {
    const list = categories.data ?? [];
    const catId = post.data?.categoryId;
    if (!catId) return undefined;
    return list.find((item) => item.id === catId || item.slug === catId)?.name;
  }, [categories.data, post.data?.categoryId]);

  const roots = useMemo(() => {
    const list = (comments.data ?? []).filter((item) => !item.parentId);
    if (sort === 'populaires') {
      return [...list].sort((a, b) => b.likeCount - a.likeCount || b.createdAt.localeCompare(a.createdAt));
    }
    return [...list].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [comments.data, sort]);

  const repliesByParent = useMemo(() => {
    const map = new Map<string, Comment[]>();
    for (const item of comments.data ?? []) {
      if (!item.parentId) continue;
      const bucket = map.get(item.parentId) ?? [];
      bucket.push(item);
      map.set(item.parentId, bucket);
    }
    return map;
  }, [comments.data]);

  const participantCount = useMemo(() => {
    const ids = new Set<string>();
    if (post.data?.userId) ids.add(post.data.userId);
    for (const item of comments.data ?? []) ids.add(item.userId);
    return ids.size;
  }, [comments.data, post.data?.userId]);

  const participantNames = useMemo(() => {
    const names: string[] = [];
    if (post.data?.username) names.push(post.data.username);
    for (const item of comments.data ?? []) {
      const name = item.username ?? 'Membre';
      if (!names.includes(name)) names.push(name);
      if (names.length >= 4) break;
    }
    return names;
  }, [comments.data, post.data?.username]);

  const replyTarget = replyToId
    ? (comments.data ?? []).find((item) => item.id === replyToId)
    : undefined;

  function focusComposer(parentId?: string) {
    setReplyToId(parentId);
    requestAnimationFrame(() => inputRef.current?.focus());
  }

  function submitComment() {
    const trimmed = body.trim();
    if (!trimmed) return;
    createComment.mutate(
      { body: trimmed, parentId: replyToId },
      {
        onSuccess: () => {
          setBody('');
          setReplyToId(undefined);
        },
      },
    );
  }

  if (post.isLoading) {
    return (
      <Screen showBack title="Débat">
        <ActivityIndicator color={colors.brand} />
      </Screen>
    );
  }

  if (!post.data) {
    return (
      <Screen showBack title="Débat">
        <ErrorBanner message={post.error ? errorMessage(post.error) : 'Publication introuvable'} />
      </Screen>
    );
  }

  const item = post.data;
  const refreshing =
    post.isRefetching || comments.isRefetching || categories.isRefetching;
  const onRefresh = () => {
    void Promise.all([post.refetch(), comments.refetch(), categories.refetch()]);
  };

  return (
    <Screen scroll={false} tight showBack={false}>
      <View style={styles.topBar}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Retour"
          onPress={() => router.back()}
          style={styles.iconBtn}
          testID="button-Retour"
        >
          <Ionicons name="chevron-back" size={24} color={colors.gold} />
        </Pressable>
        <AppText accessibilityRole="header" variant="display" style={styles.title}>
          Débat
        </AppText>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Plus d’options"
          onPress={() => setMenuOpen((open) => !open)}
          style={styles.iconBtn}
          testID="debate-menu"
        >
          <Ionicons name="ellipsis-horizontal" size={22} color={colors.gold} />
        </Pressable>
      </View>

      {menuOpen ? (
        <View style={styles.menu}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={item.likedByMe ? 'Retirer le like' : 'Aimer'}
            onPress={() => {
              like.mutate({ id: item.id, liked: item.likedByMe });
              setMenuOpen(false);
            }}
            style={styles.menuItem}
            testID={`like-${item.id}`}
          >
            <AppText variant="gold">{item.likedByMe ? 'Retirer le j’aime' : 'Aimer'}</AppText>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Signaler"
            onPress={() => {
              setMenuOpen(false);
              router.push({
                pathname: '/(app)/report',
                params: { targetType: 'post', targetId: item.id },
              });
            }}
            style={styles.menuItem}
          >
            <AppText variant="muted">Signaler la discussion</AppText>
          </Pressable>
          {item.userId && item.userId !== me.data?.id ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Signaler l’auteur"
              onPress={() => {
                setMenuOpen(false);
                router.push({
                  pathname: '/(app)/report',
                  params: { targetType: 'user', targetId: item.userId },
                });
              }}
              style={styles.menuItem}
              testID="debate-report-author"
            >
              <AppText variant="muted">Signaler l’auteur</AppText>
            </Pressable>
          ) : null}
        </View>
      ) : null}

      <ErrorBanner message={post.error ? errorMessage(post.error) : ''} />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: 88 + insets.bottom }]}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <AppRefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            testID="debate-refresh"
          />
        }
      >
        {categoryName ? (
          <View style={styles.categoryPill}>
            <AppText style={styles.categoryLabel}>{categoryName}</AppText>
          </View>
        ) : null}

        <AppText variant="display" style={styles.headline}>
          {item.body}
        </AppText>

        {item.imageUrl ? (
          <BleedImage uri={item.imageUrl} style={styles.image} recyclingKey={item.imageUrl} />
        ) : null}

        <View style={styles.participants}>
          <View style={styles.avatarStack}>
            {participantNames.slice(0, 4).map((name, index) => (
              <View key={`${name}-${index}`} style={[styles.stackAvatar, { left: index * 16, zIndex: 4 - index }]}>
                <Avatar size={28} label={name} />
              </View>
            ))}
          </View>
          <AppText variant="muted" style={styles.participantsLabel}>
            {participantCount} participant{participantCount > 1 ? 's' : ''}
          </AppText>
        </View>

        <View style={styles.ctaRow}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={item.savedByMe ? 'Ne plus suivre' : 'Suivre'}
            onPress={() => save.mutate({ id: item.id, saved: item.savedByMe })}
            style={[styles.cta, styles.ctaFollow, item.savedByMe && styles.ctaFollowActive]}
            testID="button-Suivre"
          >
            <AppText style={styles.ctaFollowLabel}>{item.savedByMe ? 'Suivi' : 'Suivre'}</AppText>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Participer"
            onPress={() => focusComposer()}
            style={[styles.cta, styles.ctaJoin]}
            testID="button-Participer"
          >
            <AppText style={styles.ctaJoinLabel}>Participer</AppText>
          </Pressable>
        </View>

        <View style={styles.tabs}>
          {(
            [
              { id: 'populaires', label: 'Populaires' },
              { id: 'recents', label: 'Récents' },
            ] as const
          ).map((tab) => {
            const active = sort === tab.id;
            return (
              <Pressable
                key={tab.id}
                accessibilityRole="tab"
                accessibilityState={{ selected: active }}
                accessibilityLabel={tab.label}
                onPress={() => setSort(tab.id)}
                style={styles.tab}
                testID={`debate-tab-${tab.id}`}
              >
                <AppText style={[styles.tabLabel, active && styles.tabLabelActive]}>{tab.label}</AppText>
                {active ? <View style={styles.tabUnderline} /> : <View style={styles.tabUnderlineGap} />}
              </Pressable>
            );
          })}
        </View>

        <ErrorBanner message={comments.error ? errorMessage(comments.error) : ''} />

        {comments.isLoading ? (
          <ActivityIndicator color={colors.brand} />
        ) : roots.length === 0 ? (
          <AppText variant="muted">Ouvre la discussion — avec respect.</AppText>
        ) : (
          roots.map((comment) => {
            const replies = repliesByParent.get(comment.id) ?? [];
            const open = Boolean(expandedReplies[comment.id]);
            return (
              <View key={comment.id}>
                <DebateCommentRow
                  comment={comment}
                  replyCount={replies.length}
                  repliesExpanded={open}
                  onLike={() => likeComment.mutate({ id: comment.id, liked: comment.likedByMe })}
                  onReply={() => focusComposer(comment.id)}
                  onReport={() =>
                    router.push({
                      pathname: '/(app)/report',
                      params: { targetType: 'comment', targetId: comment.id },
                    })
                  }
                  onShowReplies={
                    replies.length > 0
                      ? () =>
                          setExpandedReplies((prev) => ({
                            ...prev,
                            [comment.id]: !prev[comment.id],
                          }))
                      : undefined
                  }
                />
                {open
                  ? replies.map((reply) => (
                      <View key={reply.id} style={styles.replyIndent}>
                        <DebateCommentRow
                          comment={reply}
                          onLike={() => likeComment.mutate({ id: reply.id, liked: reply.likedByMe })}
                          onReply={() => focusComposer(comment.id)}
                          onReport={() =>
                            router.push({
                              pathname: '/(app)/report',
                              params: { targetType: 'comment', targetId: reply.id },
                            })
                          }
                        />
                      </View>
                    ))
                  : null}
              </View>
            );
          })
        )}
      </ScrollView>

      <View style={[styles.composer, { paddingBottom: Math.max(insets.bottom, 10) }]}>
        {replyTarget ? (
          <View style={styles.replyBanner}>
            <AppText variant="muted" style={styles.replyBannerText} numberOfLines={1}>
              Réponse à {replyTarget.username ?? 'Membre'}
            </AppText>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Annuler la réponse"
              onPress={() => setReplyToId(undefined)}
            >
              <AppText variant="gold">Annuler</AppText>
            </Pressable>
          </View>
        ) : null}
        <View style={styles.composerRow}>
          <TextInput
            ref={inputRef}
            accessibilityLabel="Partage ton point de vue"
            placeholder="Partage ton point de vue..."
            placeholderTextColor={colors.muted}
            value={body}
            onChangeText={setBody}
            style={styles.composerInput}
            testID="input-débat-réponse"
          />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Envoyer"
            accessibilityState={{ disabled: createComment.isPending || !body.trim() }}
            disabled={createComment.isPending || !body.trim()}
            onPress={submitComment}
            style={styles.sendBtn}
            testID="button-Envoyer"
          >
            {createComment.isPending ? (
              <ActivityIndicator color={colors.gold} />
            ) : (
              <Ionicons name="send" size={18} color={colors.gold} />
            )}
          </Pressable>
        </View>
        {createComment.error ? <ErrorBanner message={errorMessage(createComment.error)} /> : null}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  iconBtn: {
    width: tapMin,
    height: tapMin,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    flex: 1,
    textAlign: 'center',
    marginBottom: 0,
    fontSize: 24,
    lineHeight: 30,
  },
  menu: {
    backgroundColor: colors.card,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.line,
    padding: spacing.md,
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  menuItem: {
    minHeight: tapMin - 8,
    justifyContent: 'center',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: spacing.xl,
  },
  categoryPill: {
    alignSelf: 'flex-start',
    backgroundColor: colors.clay,
    borderRadius: radius.full,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    marginBottom: spacing.md,
  },
  categoryLabel: {
    color: colors.ink,
    fontFamily: fonts.sansMedium,
    fontSize: 12,
  },
  headline: {
    fontSize: 26,
    lineHeight: 34,
    marginBottom: spacing.lg,
  },
  image: {
    width: '100%',
    height: 220,
    marginHorizontal: -8,
    marginBottom: spacing.lg,
  },
  participants: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  avatarStack: {
    width: 28 + 3 * 16,
    height: 28,
    position: 'relative',
  },
  stackAvatar: {
    position: 'absolute',
    top: 0,
  },
  participantsLabel: {
    flexShrink: 1,
  },
  ctaRow: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.xl,
  },
  cta: {
    flex: 1,
    minHeight: tapMin + 4,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ctaFollow: {
    backgroundColor: colors.brandDark,
  },
  ctaFollowActive: {
    backgroundColor: colors.gold,
  },
  ctaFollowLabel: {
    color: colors.brandFg,
    fontFamily: fonts.sansSemi,
    fontSize: 15,
  },
  ctaJoin: {
    backgroundColor: colors.success,
  },
  ctaJoinLabel: {
    color: colors.ink,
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
  replyIndent: {
    marginLeft: spacing.xl,
  },
  composer: {
    borderTopWidth: 1,
    borderTopColor: colors.line,
    backgroundColor: colors.surface,
    paddingTop: spacing.sm,
    gap: spacing.sm,
  },
  replyBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  replyBannerText: {
    flex: 1,
    fontSize: 12,
  },
  composerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  composerInput: {
    flex: 1,
    minHeight: 48,
    borderRadius: radius.full,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.line,
    paddingHorizontal: spacing.lg,
    color: colors.ink,
    fontFamily: fonts.sans,
    fontSize: 15,
  },
  sendBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
