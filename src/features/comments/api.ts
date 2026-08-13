import { z } from 'zod';

import { api } from '@/api/client';
import { messageSchema } from '@/features/auth/types';

export const commentSchema = z.object({
  id: z.string(),
  postId: z.string(),
  userId: z.string(),
  username: z.string().optional(),
  parentId: z.string().optional(),
  body: z.string(),
  status: z.string(),
  likeCount: z.number(),
  likedByMe: z.boolean(),
  createdAt: z.string(),
});

export type Comment = z.infer<typeof commentSchema>;

export async function listComments(postId: string): Promise<Comment[]> {
  return api.get(`/posts/${postId}/comments`, z.array(commentSchema));
}

export async function createComment(postId: string, body: string, parentId?: string): Promise<Comment> {
  return api.post(
    `/posts/${postId}/comments`,
    { body, parentId },
    commentSchema,
  );
}

export async function likeComment(id: string) {
  return api.post(`/comments/${id}/like`, undefined, messageSchema);
}

export async function unlikeComment(id: string) {
  return api.del(`/comments/${id}/like`, messageSchema);
}
