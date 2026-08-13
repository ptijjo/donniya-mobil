import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import * as moderationApi from '@/features/moderation/api';
import type { CreateReportBody } from '@/features/moderation/api';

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
    mutationFn: ({ id, action }: { id: string; action: 'hide' | 'delete' | 'reject' }) =>
      moderationApi.resolveReport(id, action),
    onSuccess: () => {
      client.invalidateQueries({ queryKey: ['moderation', 'reports'] });
    },
  });
}
