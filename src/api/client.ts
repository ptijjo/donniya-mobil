import { z } from 'zod';

import { ApiError } from '@/api/errors';
import { send, type HttpOptions } from '@/api/http';
import { refreshSession } from '@/api/refresh';

export type RequestOptions = HttpOptions & {
  skipRefresh?: boolean;
};

export async function apiRequest<T>(
  path: string,
  dataSchema: z.ZodType<T>,
  options: RequestOptions = {},
): Promise<T> {
  try {
    return await send(path, dataSchema, options);
  } catch (error) {
    const canRefresh =
      error instanceof ApiError &&
      error.status === 401 &&
      options.auth !== false &&
      !options.skipRefresh;

    if (!canRefresh) {
      throw error;
    }

    const refreshed = await refreshSession();
    if (!refreshed) {
      throw error;
    }

    return send(path, dataSchema, options);
  }
}

export const api = {
  get: <T>(path: string, schema: z.ZodType<T>, options?: RequestOptions) =>
    apiRequest(path, schema, { ...options, method: 'GET' }),
  post: <T>(path: string, body: unknown, schema: z.ZodType<T>, options?: RequestOptions) =>
    apiRequest(path, schema, { ...options, method: 'POST', body }),
  postForm: <T>(path: string, formData: FormData, schema: z.ZodType<T>, options?: RequestOptions) =>
    apiRequest(path, schema, { ...options, method: 'POST', formData }),
  patch: <T>(path: string, body: unknown, schema: z.ZodType<T>, options?: RequestOptions) =>
    apiRequest(path, schema, { ...options, method: 'PATCH', body }),
  del: <T>(path: string, schema: z.ZodType<T>, options?: RequestOptions) =>
    apiRequest(path, schema, { ...options, method: 'DELETE' }),
};
