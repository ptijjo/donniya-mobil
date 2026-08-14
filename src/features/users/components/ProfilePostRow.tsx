import { Pressable, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';

import type { Post } from '@/features/posts/types';
import { formatRelativeFr } from '@/lib/relative-time';
import { colors, radius, spacing, tapMin } from '@/theme';
import { AppText } from '@/ui/AppText';
import { Avatar } from '@/ui/Avatar';


type ProfilePostRowProps = {
  post: Post;
  onPress: () => void;
};

export function ProfilePostRow({ post, onPress }: ProfilePostRowProps) {
  const author = post.username ?? 'Membre';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Publication de ${author}`}
      onPress={onPress}
      style={styles.card}
      testID={`profile-post-${post.id}`}
    >
      <View style={styles.header}>
        <Avatar uri={post.avatarUrl} size={36} label={`Avatar de ${author}`} />
        <View style={styles.headerCopy}>
          <AppText variant="label" style={styles.author} numberOfLines={1}>
            {author}
          </AppText>
          <AppText variant="muted" style={styles.time}>
            {formatRelativeFr(post.createdAt)}
          </AppText>
        </View>
      </View>
      <AppText style={styles.body} numberOfLines={5}>
        {post.body}
      </AppText>
      {post.imageUrl ? (
        <Image
          source={{ uri: post.imageUrl }}
          style={styles.image}
          contentFit="cover"
          recyclingKey={post.id}
        />
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    paddingVertical: spacing.lg,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.line,
    gap: spacing.md,
    minHeight: tapMin,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  headerCopy: {
    flex: 1,
    gap: 2,
  },
  author: {
    marginBottom: 0,
  },
  time: {
    fontSize: 12,
  },
  body: {
    lineHeight: 22,
  },
  image: {
    width: '100%',
    height: 180,
    borderRadius: radius.xl,
    backgroundColor: colors.card,
  },
});
