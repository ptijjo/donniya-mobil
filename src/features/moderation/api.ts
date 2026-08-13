import { z } from 'zod';

import { api } from '@/api/client';

export const reportSchema = z.object({
  id: z.string(),
  reporterId: z.string(),
  targetType: z.string(),
  targetId: z.string(),
  reason: z.string(),
  details: z.string().optional(),
  status: z.string(),
  createdAt: z.string(),
});

export type Report = z.infer<typeof reportSchema>;

export type CreateReportBody = {
  targetType: 'post' | 'comment' | 'user';
  targetId: string;
  reason: string;
  details?: string;
};

export async function createReport(body: CreateReportBody): Promise<Report> {
  return api.post('/reports', body, reportSchema);
}

export const sanctionSchema = z.object({
  id: z.string(),
  userId: z.string(),
  moderatorId: z.string(),
  type: z.string(),
  reason: z.string(),
  until: z.string().nullable().optional(),
  createdAt: z.string(),
});

export async function listOpenReports(): Promise<Report[]> {
  return api.get('/moderation/reports', z.array(reportSchema));
}

export async function resolveReport(id: string, action: 'hide' | 'delete' | 'reject', reason?: string) {
  return api.patch(`/moderation/reports/${id}`, { action, reason }, reportSchema);
}

export async function createSanction(body: {
  userId: string;
  type: 'warning' | 'suspend' | 'ban';
  reason: string;
  until?: string;
}) {
  return api.post('/moderation/sanctions', body, sanctionSchema);
}
