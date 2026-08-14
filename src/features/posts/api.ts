import { z } from 'zod';

import { api } from '@/api/client';
import { messageSchema } from '@/features/auth/types';
import { postSchema, type CreatePostBody, type ListPostsParams, type Post, type UploadPostImageInput } from '@/features/posts/types';

export type { CreatePostBody, CreatePostInput, ListPostsParams, Post, UploadPostImageInput } from '@/features/posts/types';

export async function listPosts(params: ListPostsParams = {}): Promise<Post[]> {
  const query = new URLSearchParams();
  query.set('page', String(params.page ?? 1));
  query.set('limit', String(params.limit ?? 20));
  if (params.category) {
    query.set('category', params.category);
  }
  if (params.authorId) {
    query.set('authorId', params.authorId);
  }
  return api.get(`/posts?${query.toString()}`, z.array(postSchema));
}

export async function listSavedPosts(params: { page?: number; limit?: number } = {}): Promise<Post[]> {
  const query = new URLSearchParams();
  query.set('page', String(params.page ?? 1));
  query.set('limit', String(params.limit ?? 20));
  return api.get(`/posts/saved?${query.toString()}`, z.array(postSchema));
}

export async function getPost(id: string): Promise<Post> {
  return api.get(`/posts/${id}`, postSchema);
}

export async function createPost(body: CreatePostBody): Promise<Post> {
  return api.post('/posts', body, postSchema);
}

/** POST /posts/:id/image — multipart champ `image` (stockage WebP côté API). */
export async function uploadPostImage(postId: string, input: UploadPostImageInput): Promise<Post> {
  const mimeType = input.mimeType ?? 'image/jpeg';
  const fileName = input.fileName ?? 'post.jpg';
  const formData = new FormData();
  formData.append('image', {
    uri: input.uri,
    name: fileName,
    type: mimeType,
  } as unknown as Blob);

  return api.postForm(`/posts/${postId}/image`, formData, postSchema, {
    timeoutMs: 30_000,
  });
}

export async function likePost(id: string) {
  return api.post(`/posts/${id}/like`, undefined, messageSchema);
}

export async function unlikePost(id: string) {
  return api.del(`/posts/${id}/like`, messageSchema);
}

export async function savePost(id: string) {
  return api.post(`/posts/${id}/save`, undefined, messageSchema);
}

export async function unsavePost(id: string) {
  return api.del(`/posts/${id}/save`, messageSchema);
}

export async function deletePost(id: string) {
  return api.del(`/posts/${id}`, messageSchema);
}
