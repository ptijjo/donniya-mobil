import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import * as commentsApi from '@/features/comments/api';

export function commentsQueryKey(postId: string) {
  return ['comments', postId] as const;
}

export function useComments(postId: string) {
  return useQuery({
    queryKey: commentsQueryKey(postId),
    queryFn: () => commentsApi.listComments(postId),
    enabled: postId.length > 0,
  });
}

export function useCreateComment(postId: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (body: string) => commentsApi.createComment(postId, body),
    onSuccess: () => {
      client.invalidateQueries({ queryKey: commentsQueryKey(postId) });
    },
  });
}
