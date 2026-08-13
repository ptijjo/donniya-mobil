import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import * as projectsApi from '@/features/projects/api';
import type { CreateProjectBody, ListProjectsParams } from '@/features/projects/api';

export const projectsQueryKey = ['projects'] as const;

export function useProjects(params: ListProjectsParams = {}) {
  return useQuery({
    queryKey: [...projectsQueryKey, params],
    queryFn: () => projectsApi.listProjects(params),
  });
}

export function useProject(id: string) {
  return useQuery({
    queryKey: [...projectsQueryKey, id],
    queryFn: () => projectsApi.getProject(id),
    enabled: id.length > 0,
  });
}

export function useCreateProject() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (body: CreateProjectBody) => projectsApi.createProject(body),
    onSuccess: () => client.invalidateQueries({ queryKey: projectsQueryKey }),
  });
}

export function useToggleProjectMembership() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, isMember }: { id: string; isMember: boolean }) => {
      if (isMember) {
        return projectsApi.leaveProject(id);
      }
      return projectsApi.joinProject(id);
    },
    onSuccess: () => client.invalidateQueries({ queryKey: projectsQueryKey }),
  });
}
