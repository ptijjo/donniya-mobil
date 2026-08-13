import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import * as groupsApi from '@/features/groups/api';
import type { CreateGroupBody, ListGroupsParams } from '@/features/groups/api';

export const groupsQueryKey = ['groups'] as const;

export function useGroups(params: ListGroupsParams = {}) {
  return useQuery({
    queryKey: [...groupsQueryKey, params],
    queryFn: () => groupsApi.listGroups(params),
  });
}

export function useGroup(id: string) {
  return useQuery({
    queryKey: [...groupsQueryKey, id],
    queryFn: () => groupsApi.getGroup(id),
    enabled: id.length > 0,
  });
}

export function useCreateGroup() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (body: CreateGroupBody) => groupsApi.createGroup(body),
    onSuccess: () => client.invalidateQueries({ queryKey: groupsQueryKey }),
  });
}

export function useToggleGroupMembership() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, isMember }: { id: string; isMember: boolean }) => {
      if (isMember) {
        return groupsApi.leaveGroup(id);
      }
      return groupsApi.joinGroup(id);
    },
    onSuccess: () => client.invalidateQueries({ queryKey: groupsQueryKey }),
  });
}
