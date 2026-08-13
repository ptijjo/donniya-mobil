import { z } from 'zod';

import { api } from '@/api/client';

export const groupSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string().optional(),
  coverUrl: z.string().optional(),
  ownerId: z.string(),
  memberCount: z.number(),
  isMember: z.boolean(),
  createdAt: z.string(),
});

export const groupPageSchema = z.object({
  items: z.array(groupSchema),
  page: z.number(),
  limit: z.number(),
  total: z.number(),
  totalPages: z.number(),
});

export type Group = z.infer<typeof groupSchema>;
export type GroupPage = z.infer<typeof groupPageSchema>;

export type ListGroupsParams = {
  q?: string;
  page?: number;
  limit?: number;
};

export type CreateGroupBody = {
  name: string;
  description?: string;
};

export async function listGroups(params: ListGroupsParams = {}): Promise<GroupPage> {
  const q = new URLSearchParams();
  if (params.q) q.set('q', params.q);
  q.set('page', String(params.page ?? 1));
  q.set('limit', String(params.limit ?? 10));
  return api.get(`/groups?${q}`, groupPageSchema);
}

export async function getGroup(id: string): Promise<Group> {
  return api.get(`/groups/${id}`, groupSchema);
}

export async function createGroup(body: CreateGroupBody): Promise<Group> {
  return api.post('/groups', body, groupSchema);
}

export async function joinGroup(id: string): Promise<Group> {
  return api.post(`/groups/${id}/membership`, undefined, groupSchema);
}

export async function leaveGroup(id: string): Promise<Group> {
  return api.del(`/groups/${id}/membership`, groupSchema);
}
