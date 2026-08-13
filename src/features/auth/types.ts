import { z } from 'zod';

export const tokensSchema = z.object({
  accessToken: z.string().min(1),
  refreshToken: z.string().min(1),
  sessionId: z.string().min(1),
});

export type Tokens = z.infer<typeof tokensSchema>;

export const messageSchema = z.object({
  message: z.string(),
});

export type MessageResponse = z.infer<typeof messageSchema>;
