import { Pressable, StyleSheet, View } from 'react-native';

import type { Post } from '@/features/posts/types';
import { colors, fonts, radius, spacing, tapMin } from '@/theme';
import { AppText } from '@/ui/AppText';
import { Avatar } from '@/ui/Avatar';

type DiscussionCardProps = {
  post: Post;
  onPress: () => void;
  onLike: () => void;
  onReport: () => void;
};

/** Carte « discussion » style accueil (serif + CTA Débat). */
export function DiscussionCard({ post, onPress, onLike, onReport }: DiscussionCardProps) {
  const author = post.username ?? 'Membre';

  return (
    <View style={styles.card}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Discussion de ${author}`}
        onPress={onPress}
        style={styles.main}
      >
        <AppText variant="display" style={styles.body} numberOfLines={4}>
          {post.body}
        </AppText>
      </Pressable>

      <View style={styles.footer}>
        <View style={styles.meta}>
          <Avatar uri={post.avatarUrl} size={28} label={`Avatar de ${author}`} />
          <AppText variant="muted" style={styles.metaText} numberOfLines={1}>
            {author}
            {'  ·  '}
            {post.commentCount} réponses · {post.likeCount} j’aime
          </AppText>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Ouvrir le débat"
          onPress={onPress}
          style={styles.debate}
          testID={`feed-debate-${post.id}`}
        >
          <AppText style={styles.debateLabel}>Débat</AppText>
        </Pressable>
      </View>

      <View style={styles.actions}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={post.likedByMe ? 'Retirer le like' : 'Aimer'}
          onPress={onLike}
          style={styles.action}
          testID={`feed-like-${post.id}`}
        >
          <AppText variant={post.likedByMe ? 'gold' : 'muted'}>
            {post.likedByMe ? 'Aimé' : 'Aimer'} · {post.likeCount}
          </AppText>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Signaler"
          onPress={onReport}
          style={styles.action}
          testID={`feed-report-${post.id}`}
        >
          <AppText variant="muted">Signaler</AppText>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.xl,
    padding: spacing.lg,
    marginBottom: spacing.md,
    gap: spacing.md,
    borderWidth: 1,
    borderColor: colors.line,
  },
  main: {
    gap: spacing.sm,
  },
  body: {
    fontSize: 20,
    lineHeight: 28,
    marginBottom: 0,
    fontFamily: fonts.serif,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  meta: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minWidth: 0,
  },
  metaText: {
    flexShrink: 1,
  },
  debate: {
    minHeight: tapMin - 8,
    paddingHorizontal: spacing.md,
    borderRadius: radius.full,
    backgroundColor: colors.gold,
    alignItems: 'center',
    justifyContent: 'center',
  },
  debateLabel: {
    color: colors.brandFg,
    fontFamily: fonts.sansSemi,
    fontSize: 14,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.line,
    paddingTop: spacing.sm,
  },
  action: {
    minHeight: tapMin - 8,
    justifyContent: 'center',
  },
});
