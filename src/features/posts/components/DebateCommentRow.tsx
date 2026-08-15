import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import type { Comment } from '@/features/comments/api';
import { formatRelativeFr } from '@/lib/relative-time';
import { colors, fonts, spacing, tapMin } from '@/theme';
import { AppText } from '@/ui/AppText';
import { Avatar } from '@/ui/Avatar';

type DebateCommentRowProps = {
  comment: Comment;
  replyCount?: number;
  onLike: () => void;
  onReply: () => void;
  onReport?: () => void;
  onShowReplies?: () => void;
  repliesExpanded?: boolean;
};

export function DebateCommentRow({
  comment,
  replyCount = 0,
  onLike,
  onReply,
  onReport,
  onShowReplies,
  repliesExpanded = false,
}: DebateCommentRowProps) {
  const author = comment.username ?? 'Membre';

  return (
    <View style={styles.row}>
      <Avatar size={36} label={`Avatar de ${author}`} />
      <View style={styles.content}>
        <View style={styles.meta}>
          <AppText variant="label" style={styles.author} numberOfLines={1}>
            {author}
          </AppText>
          <AppText variant="muted" style={styles.time}>
            {formatRelativeFr(comment.createdAt)}
          </AppText>
        </View>
        <AppText style={styles.body}>{comment.body}</AppText>
        <View style={styles.actions}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={comment.likedByMe ? 'Retirer le like' : 'Aimer'}
            onPress={onLike}
            style={styles.action}
            testID={`comment-like-${comment.id}`}
          >
            <Ionicons
              name={comment.likedByMe ? 'thumbs-up' : 'thumbs-up-outline'}
              size={16}
              color={comment.likedByMe ? colors.gold : colors.muted}
            />
            <AppText variant={comment.likedByMe ? 'gold' : 'muted'} style={styles.actionLabel}>
              {comment.likeCount}
            </AppText>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Répondre"
            onPress={onReply}
            style={styles.action}
            testID={`comment-reply-${comment.id}`}
          >
            <AppText variant="muted" style={styles.actionLabel}>
              Répondre
            </AppText>
          </Pressable>
          {onReport ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Signaler"
              onPress={onReport}
              style={styles.action}
              testID={`comment-report-${comment.id}`}
            >
              <AppText variant="muted" style={styles.actionLabel}>
                Signaler
              </AppText>
            </Pressable>
          ) : null}
        </View>
        {replyCount > 0 && onShowReplies ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={
              repliesExpanded
                ? 'Masquer les réponses'
                : `Voir ${replyCount} réponse${replyCount > 1 ? 's' : ''}`
            }
            onPress={onShowReplies}
            style={styles.repliesLink}
            testID={`comment-replies-${comment.id}`}
          >
            <AppText variant="gold">
              {repliesExpanded
                ? 'Masquer les réponses'
                : `Voir ${replyCount} réponse${replyCount > 1 ? 's' : ''}`}
            </AppText>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.line,
  },
  content: {
    flex: 1,
    minWidth: 0,
    gap: spacing.sm,
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: spacing.sm,
  },
  author: {
    marginBottom: 0,
    flexShrink: 1,
    fontFamily: fonts.sansSemi,
  },
  time: {
    fontSize: 12,
  },
  body: {
    lineHeight: 22,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
  },
  action: {
    minHeight: tapMin - 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  actionLabel: {
    fontSize: 13,
  },
  repliesLink: {
    minHeight: tapMin - 12,
    justifyContent: 'center',
  },
});
