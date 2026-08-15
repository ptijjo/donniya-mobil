import { z } from 'zod';

import { api } from '@/api/client';

export const REPORT_REASONS = [
  { value: 'SPAM', label: 'Spam' },
  { value: 'HARASSMENT', label: 'Harcèlement' },
  { value: 'MISINFORMATION', label: 'Désinformation' },
  { value: 'OFF_TOPIC', label: 'Hors sujet' },
  { value: 'OTHER', label: 'Autre' },
] as const;

export type ReportReason = (typeof REPORT_REASONS)[number]['value'];
export type ReportTargetType = 'post' | 'comment' | 'user';
export type ReportStatus = 'open' | 'resolved' | 'rejected';
export type ResolveAction = 'approve' | 'hide' | 'delete' | 'reject';
export type SanctionType = 'warning' | 'suspend' | 'ban';

export const reportReasonSchema = z.enum([
  'SPAM',
  'HARASSMENT',
  'MISINFORMATION',
  'OFF_TOPIC',
  'OTHER',
]);

export const reportSchema = z.object({
  id: z.string(),
  reporterId: z.string(),
  targetType: z.enum(['post', 'comment', 'user']),
  targetId: z.string(),
  reason: z.string(),
  details: z.string().optional(),
  status: z.enum(['open', 'resolved', 'rejected']),
  createdAt: z.string(),
});

export type Report = z.infer<typeof reportSchema>;

export type CreateReportBody = {
  targetType: ReportTargetType;
  targetId: string;
  reason: ReportReason;
  details?: string;
};

export async function createReport(body: CreateReportBody): Promise<Report> {
  return api.post('/reports', body, reportSchema);
}

export const sanctionSchema = z.object({
  id: z.string(),
  userId: z.string(),
  moderatorId: z.string(),
  type: z.enum(['warning', 'suspend', 'ban']),
  reason: z.string(),
  until: z.string().nullable().optional(),
  createdAt: z.string(),
});

export type Sanction = z.infer<typeof sanctionSchema>;

export const historyItemSchema = z.object({
  kind: z.enum(['sanction', 'moderation_action']),
  id: z.string(),
  action: z.string(),
  reason: z.string(),
  createdAt: z.string(),
});

export type HistoryItem = z.infer<typeof historyItemSchema>;

export async function listOpenReports(): Promise<Report[]> {
  return api.get('/moderation/reports', z.array(reportSchema));
}

export async function resolveReport(id: string, action: ResolveAction, reason?: string) {
  return api.patch(`/moderation/reports/${id}`, { action, reason }, reportSchema);
}

export async function createSanction(body: {
  userId: string;
  type: SanctionType;
  reason: string;
  until?: string;
}): Promise<Sanction> {
  return api.post('/moderation/sanctions', body, sanctionSchema);
}

export async function getUserModerationHistory(userId: string): Promise<HistoryItem[]> {
  return api.get(`/moderation/users/${userId}/history`, z.array(historyItemSchema));
}

export function reportReasonLabel(reason: string): string {
  const match = REPORT_REASONS.find((item) => item.value === reason);
  return match?.label ?? reason;
}

export function reportTargetLabel(targetType: ReportTargetType | string): string {
  switch (targetType) {
    case 'post':
      return 'Discussion';
    case 'comment':
      return 'Commentaire';
    case 'user':
      return 'Compte';
    default:
      return targetType;
  }
}
