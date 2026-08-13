import { api } from '@/api/client';
import { profileSchema, type Profile, type UpdateProfileBody } from '@/features/users/types';

export type { Profile, UpdateProfileBody };

export async function getMe(): Promise<Profile> {
  return api.get('/users/me', profileSchema);
}

export async function getUser(id: string): Promise<Profile> {
  return api.get(`/users/${id}`, profileSchema);
}

export async function updateMe(body: UpdateProfileBody): Promise<Profile> {
  return api.patch('/users/me', body, profileSchema);
}

export type UploadAvatarInput = {
  uri: string;
  fileName?: string;
  mimeType?: string;
};

/** POST /users/me/avatar — multipart champ `avatar`. */
export async function uploadAvatar(input: UploadAvatarInput): Promise<Profile> {
  const mimeType = input.mimeType ?? 'image/jpeg';
  const fileName = input.fileName ?? 'avatar.jpg';
  const formData = new FormData();
  formData.append('avatar', {
    uri: input.uri,
    name: fileName,
    type: mimeType,
  } as unknown as Blob);

  return api.postForm('/users/me/avatar', formData, profileSchema, {
    timeoutMs: 30_000,
  });
}
