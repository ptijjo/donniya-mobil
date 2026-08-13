import { api } from '@/api/client';
import { profileSchema, type Profile } from '@/features/users/types';

export type OnboardingBody = {
  intentions: string[];
  acceptCharter: boolean;
};

export async function completeOnboarding(body: OnboardingBody): Promise<Profile> {
  return api.post('/users/me/onboarding', body, profileSchema);
}

export const INTENTIONS = [
  'Apprendre',
  'Débattre',
  'Échanger',
  'Transmettre',
  'Construire',
  'Se rassembler',
] as const;
