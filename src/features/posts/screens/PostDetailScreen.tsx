import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';

import { useComments, useCreateComment } from '@/features/comments/hooks';
import { usePost, useTogglePostLike, useTogglePostSave } from '@/features/posts/hooks';
import { errorMessage } from '@/lib/error-message';
import { colors, radius, spacing } from '@/theme';
import { AppText } from '@/ui/AppText';
import { Button } from '@/ui/Button';
import { ErrorBanner } from '@/ui/ErrorBanner';
import { Screen } from '@/ui/Screen';
import { TextField } from '@/ui/TextField';

export function PostDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const postId = typeof id === 'string' ? id : '';
  const post = usePost(postId);
  const comments = useComments(postId);
  const createComment = useCreateComment(postId);
  const like = useTogglePostLike();
  const save = useTogglePostSave();
  const [body, setBody] = useState('');

  if (post.isLoading) {
    return (
      <Screen showBack title="Discussion">
        <ActivityIndicator color={colors.brand} />
      </Screen>
    );
  }

  if (!post.data) {
    return (
      <Screen showBack title="Discussion">
        <ErrorBanner message={post.error ? errorMessage(post.error) : 'Publication introuvable'} />
      </Screen>
    );
  }

  const item = post.data;

  return (
    <Screen showBack title={item.username ?? 'Discussion'} tight>
      <ErrorBanner message={post.error ? errorMessage(post.error) : ''} />
      <AppText style={styles.body}>{item.body}</AppText>
      {item.imageUrl ? (
        <Image
          source={{ uri: item.imageUrl }}
          style={styles.image}
          contentFit="cover"
          recyclingKey={item.imageUrl}
        />
      ) : null}
      <View style={styles.actions}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={item.likedByMe ? 'Retirer le like' : 'Aimer'}
          onPress={() => like.mutate({ id: item.id, liked: item.likedByMe })}
          testID={`like-${item.id}`}
          style={styles.action}
        >
          <AppText variant="brand">
            {item.likedByMe ? 'Aimé' : 'Aimer'}
            {item.likeCount ? ` · ${item.likeCount}` : ''}
          </AppText>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={item.savedByMe ? 'Retirer la sauvegarde' : 'Garder'}
          onPress={() => save.mutate({ id: item.id, saved: item.savedByMe })}
          testID={`save-${item.id}`}
          style={styles.action}
        >
          <AppText variant="brand">{item.savedByMe ? 'Gardé' : 'Garder'}</AppText>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Signaler"
          onPress={() =>
            router.push({ pathname: '/(app)/report', params: { targetType: 'post', targetId: item.id } })
          }
          style={styles.action}
        >
          <AppText variant="muted">Signaler</AppText>
        </Pressable>
      </View>

      <AppText variant="label" style={styles.section}>
        Discussion
      </AppText>
      {(comments.data ?? []).map((comment) => (
        <View key={comment.id} style={styles.comment}>
          <AppText variant="label" style={styles.author}>
            {comment.username ?? 'Membre'}
          </AppText>
          <AppText>{comment.body}</AppText>
        </View>
      ))}
      {!comments.isLoading && (comments.data ?? []).length === 0 ? (
        <AppText variant="muted">Ouvre la discussion — avec respect.</AppText>
      ) : null}

      <TextField label="Ta réponse" value={body} onChangeText={setBody} />
      <Button
        label="Répondre"
        loading={createComment.isPending}
        onPress={() => {
          if (!body.trim()) {
            return;
          }
          createComment.mutate(body.trim(), { onSuccess: () => setBody('') });
        }}
      />
      {createComment.error ? <ErrorBanner message={errorMessage(createComment.error)} /> : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: {
    marginBottom: spacing.lg,
  },
  image: {
    width: '100%',
    height: 220,
    borderRadius: radius.xl,
    marginBottom: spacing.lg,
    backgroundColor: colors.line,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.lg,
    marginBottom: spacing.md,
  },
  action: {
    minHeight: 44,
    justifyContent: 'center',
  },
  section: {
    marginTop: spacing.xl,
  },
  author: {
    marginBottom: 4,
  },
  comment: {
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
});
