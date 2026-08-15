import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import * as usersApi from '@/features/users/api';

export const meQueryKey = ['users', 'me'] as const;

export function useMe(options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: meQueryKey,
    queryFn: usersApi.getMe,
    enabled: options?.enabled ?? true,
  });
}

export function useUpdateMe() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: usersApi.updateMe,
    onSuccess: (profile) => {
      client.setQueryData(meQueryKey, profile);
    },
  });
}

export function useUploadAvatar() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: usersApi.uploadAvatar,
    onSuccess: (profile) => {
      client.setQueryData(meQueryKey, profile);
      // Les cartes post lisent avatarUrl live — invalider pour rafraîchir l’affichage.
      client.invalidateQueries({ queryKey: ['posts'] });
      client.invalidateQueries({ queryKey: ['comments'] });
    },
  });
}
