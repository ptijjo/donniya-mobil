import { z } from 'zod';

export const postSchema = z.object({
  id: z.string(),
  userId: z.string(),
  username: z.string().optional(),
  avatarUrl: z.string().optional(),
  intentions: z.array(z.string()).optional(),
  categoryId: z.string(),
  body: z.string(),
  imageUrl: z.string().optional(),
  status: z.string(),
  likeCount: z.number(),
  commentCount: z.number().default(0),
  likedByMe: z.boolean(),
  savedByMe: z.boolean(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export type Post = z.infer<typeof postSchema>;

export type CreatePostBody = {
  categoryId: string;
  body: string;
};

export type UploadPostImageInput = {
  uri: string;
  fileName?: string;
  mimeType?: string;
};

export type CreatePostInput = CreatePostBody & {
  image?: UploadPostImageInput;
};

export type ListPostsParams = {
  page?: number;
  limit?: number;
  category?: string;
  authorId?: string;
};
