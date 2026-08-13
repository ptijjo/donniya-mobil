import { useMutation, useQueryClient } from '@tanstack/react-query';

import { completeOnboarding, type OnboardingBody } from '@/features/onboarding/api';
import { meQueryKey } from '@/features/users/hooks';

export function useCompleteOnboarding() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (body: OnboardingBody) => completeOnboarding(body),
    onSuccess: (profile) => {
      client.setQueryData(meQueryKey, profile);
    },
  });
}
