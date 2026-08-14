import { Image } from 'expo-image';
import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import type { Post } from '@/features/posts/types';
import { colors, radius, spacing, tapMin } from '@/theme';
import { AppText } from '@/ui/AppText';
import { Avatar } from '@/ui/Avatar';

type PostCardProps = {
  post: Post;
  categoryName?: string;
  onPress: () => void;
  onLike: () => void;
  onReport: () => void;
};

export function PostCard({ post, categoryName, onPress, onLike, onReport }: PostCardProps) {
  const author = post.username ?? 'Membre';
  const intentions = (post.intentions ?? []).slice(0, 3);

  return (
    <View style={styles.card}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Publication de ${author}`}
        onPress={onPress}
        style={styles.main}
      >
        <View style={styles.header}>
          <Avatar uri={post.avatarUrl} size={40} label={`Avatar de ${author}`} />
          <View style={styles.headerText}>
            <View style={styles.titleRow}>
              <AppText variant="label" style={styles.author} numberOfLines={1}>
                {author}
              </AppText>
              {categoryName ? (
                <AppText variant="muted" style={styles.category} numberOfLines={1}>
                  {categoryName}
                </AppText>
              ) : null}
            </View>
            {intentions.length > 0 ? (
              <View style={styles.intentions}>
                {intentions.map((item) => (
                  <View key={item} style={styles.intention}>
                    <AppText variant="muted" style={styles.intentionLabel}>
                      {item}
                    </AppText>
                  </View>
                ))}
              </View>
            ) : null}
          </View>
        </View>

        <AppText style={styles.body} numberOfLines={5}>
          {post.body}
        </AppText>
        {post.imageUrl ? (
          <Image source={{ uri: post.imageUrl }} style={styles.image} contentFit="contain" />
        ) : null}
      </Pressable>

      <View style={styles.footer}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={post.likedByMe ? 'Retirer le like' : 'Aimer'}
          onPress={onLike}
          style={styles.action}
          testID={`feed-like-${post.id}`}
        >
          <Ionicons
            name={post.likedByMe ? 'heart' : 'heart-outline'}
            size={18}
            color={post.likedByMe ? colors.gold : colors.muted}
          />
          <AppText variant={post.likedByMe ? 'gold' : 'muted'}>{post.likeCount}</AppText>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Voir les commentaires"
          onPress={onPress}
          style={styles.action}
          testID={`feed-comments-${post.id}`}
        >
          <Ionicons name="chatbubble-outline" size={18} color={colors.muted} />
          <AppText variant="muted">{post.commentCount}</AppText>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Signaler"
          onPress={onReport}
          style={[styles.action, styles.report]}
          testID={`feed-report-${post.id}`}
        >
          <Ionicons name="flag-outline" size={18} color={colors.muted} />
          <AppText variant="muted">Signaler</AppText>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.xl,
    padding: spacing.lg,
    marginBottom: spacing.md,
    gap: spacing.md,
  },
  main: {
    gap: spacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  headerText: {
    flex: 1,
    gap: spacing.xs,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  author: {
    marginBottom: 0,
    flexShrink: 1,
  },
  category: {
    flexShrink: 1,
    textAlign: 'right',
  },
  intentions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  intention: {
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 999,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    backgroundColor: colors.surface,
  },
  intentionLabel: {
    fontSize: 12,
  },
  body: {
    lineHeight: 22,
  },
  image: {
    width: '100%',
    height: 200,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: colors.line,
    paddingTop: spacing.md,
    gap: spacing.lg,
  },
  action: {
    minHeight: tapMin,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  report: {
    marginLeft: 'auto',
  },
});
