import { z } from 'zod';

import { api } from '@/api/client';
import { messageSchema } from '@/features/auth/types';

export const notificationSchema = z.object({
  id: z.string(),
  type: z.string(),
  payload: z.string(),
  read: z.boolean(),
  createdAt: z.string(),
});

export type Notification = z.infer<typeof notificationSchema>;

export async function listNotifications(): Promise<Notification[]> {
  return api.get('/notifications', z.array(notificationSchema));
}

export async function markNotificationRead(id: string) {
  return api.patch(`/notifications/${id}/read`, undefined, messageSchema);
}

export async function markAllNotificationsRead() {
  return api.post('/notifications/read-all', undefined, messageSchema);
}

export function notificationLabel(item: Notification): string {
  switch (item.type) {
    case 'post_like':
      return 'Quelqu’un a aimé ta publication';
    case 'comment':
      return 'Nouveau commentaire sur ta publication';
    case 'comment_reply':
      return 'Quelqu’un a répondu à ton commentaire';
    case 'moderation':
      return 'Action de modération sur ton compte';
    default:
      return 'Nouvelle notification';
  }
}
