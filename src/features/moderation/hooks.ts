import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import * as moderationApi from '@/features/moderation/api';
import type {
  CreateReportBody,
  ResolveAction,
  SanctionType,
} from '@/features/moderation/api';

export function useCreateReport() {
  return useMutation({
    mutationFn: (body: CreateReportBody) => moderationApi.createReport(body),
  });
}

export function useOpenReports() {
  return useQuery({
    queryKey: ['moderation', 'reports'],
    queryFn: moderationApi.listOpenReports,
  });
}

export function useResolveReport() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      action,
      reason,
    }: {
      id: string;
      action: ResolveAction;
      reason?: string;
    }) => moderationApi.resolveReport(id, action, reason),
    onSuccess: () => {
      client.invalidateQueries({ queryKey: ['moderation', 'reports'] });
    },
  });
}

export function useCreateSanction() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (body: {
      userId: string;
      type: SanctionType;
      reason: string;
      until?: string;
    }) => moderationApi.createSanction(body),
    onSuccess: () => {
      client.invalidateQueries({ queryKey: ['moderation', 'reports'] });
    },
  });
}

export function useUserModerationHistory(userId: string | undefined) {
  return useQuery({
    queryKey: ['moderation', 'history', userId],
    queryFn: () => moderationApi.getUserModerationHistory(userId!),
    enabled: Boolean(userId),
  });
}
