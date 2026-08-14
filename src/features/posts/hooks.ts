import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import * as postsApi from '@/features/posts/api';
import type { CreatePostInput, ListPostsParams } from '@/features/posts/types';

export const postsQueryKey = ['posts'] as const;

export function usePosts(
  params: ListPostsParams = {},
  options?: { enabled?: boolean },
) {
  return useQuery({
    queryKey: [...postsQueryKey, params],
    queryFn: () => postsApi.listPosts(params),
    enabled: options?.enabled ?? true,
  });
}

export function useSavedPosts(params: { page?: number; limit?: number } = {}, options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: [...postsQueryKey, 'saved', params],
    queryFn: () => postsApi.listSavedPosts(params),
    enabled: options?.enabled ?? true,
  });
}

export function usePost(id: string) {
  return useQuery({
    queryKey: [...postsQueryKey, id],
    queryFn: () => postsApi.getPost(id),
    enabled: id.length > 0,
  });
}

export function useCreatePost() {
  const client = useQueryClient();
  return useMutation({
    // 1. Créer le post texte 2. Uploader l’image (WebP côté API) si présente
    mutationFn: async (input: CreatePostInput) => {
      const created = await postsApi.createPost({
        categoryId: input.categoryId,
        body: input.body,
      });
      if (!input.image) {
        return created;
      }
      return postsApi.uploadPostImage(created.id, input.image);
    },
    onSuccess: () => {
      client.invalidateQueries({ queryKey: postsQueryKey });
    },
  });
}

export function useTogglePostLike() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, liked }: { id: string; liked: boolean }) => {
      if (liked) {
        await postsApi.unlikePost(id);
      } else {
        await postsApi.likePost(id);
      }
    },
    onSuccess: () => {
      client.invalidateQueries({ queryKey: postsQueryKey });
    },
  });
}

export function useTogglePostSave() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, saved }: { id: string; saved: boolean }) => {
      if (saved) {
        await postsApi.unsavePost(id);
      } else {
        await postsApi.savePost(id);
      }
    },
    onSuccess: () => {
      client.invalidateQueries({ queryKey: postsQueryKey });
    },
  });
}
