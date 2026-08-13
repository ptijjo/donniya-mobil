import { z } from 'zod';

import { api } from '@/api/client';

export const projectSchema = z.object({
  id: z.string(),
  groupId: z.string(),
  groupName: z.string().optional(),
  name: z.string(),
  description: z.string().optional(),
  status: z.enum(['OPEN', 'DONE']),
  ownerId: z.string(),
  memberCount: z.number(),
  isMember: z.boolean(),
  createdAt: z.string(),
});

export const projectPageSchema = z.object({
  items: z.array(projectSchema),
  page: z.number(),
  limit: z.number(),
  total: z.number(),
  totalPages: z.number(),
});

export type Project = z.infer<typeof projectSchema>;
export type ProjectPage = z.infer<typeof projectPageSchema>;

export const STATUS_LABELS: Record<Project['status'], string> = {
  OPEN: 'Ouvert',
  DONE: 'Terminé',
};

export type ListProjectsParams = {
  groupId?: string;
  page?: number;
  limit?: number;
};

export type CreateProjectBody = {
  groupId: string;
  name: string;
  description?: string;
};

export async function listProjects(params: ListProjectsParams = {}): Promise<ProjectPage> {
  const q = new URLSearchParams();
  if (params.groupId) q.set('groupId', params.groupId);
  q.set('page', String(params.page ?? 1));
  q.set('limit', String(params.limit ?? 10));
  return api.get(`/projects?${q}`, projectPageSchema);
}

export async function getProject(id: string): Promise<Project> {
  return api.get(`/projects/${id}`, projectSchema);
}

export async function createProject(body: CreateProjectBody): Promise<Project> {
  return api.post('/projects', body, projectSchema);
}

export async function joinProject(id: string): Promise<Project> {
  return api.post(`/projects/${id}/membership`, undefined, projectSchema);
}

export async function leaveProject(id: string): Promise<Project> {
  return api.del(`/projects/${id}/membership`, projectSchema);
}
