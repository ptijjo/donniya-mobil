import { z } from 'zod';

export const roleSchema = z.enum(['USER', 'MODERATOR', 'ADMIN']);

export const profileSchema = z.object({
  id: z.string(),
  email: z.string().optional(),
  username: z.string(),
  bio: z.string(),
  avatarUrl: z.string(),
  country: z.string(),
  city: z.string(),
  interests: z
    .array(z.string())
    .nullable()
    .optional()
    .transform((value) => value ?? []),
  onboardingCompleted: z.boolean(),
  charterAccepted: z.boolean(),
  role: roleSchema.optional(),
});

export type Profile = z.infer<typeof profileSchema>;

export type UpdateProfileBody = {
  username?: string;
  bio?: string;
  avatarUrl?: string;
  country?: string;
  city?: string;
  interests?: string[];
};
