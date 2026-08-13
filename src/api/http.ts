import { z } from 'zod';

import { getConfig } from '@/config';
import { envelopeSchema } from '@/api/envelope';
import { ApiError } from '@/api/errors';
import { getAccessToken } from '@/auth/session';

const TIMEOUT_MS = 15_000;

export type HttpOptions = {
  method?: 'GET' | 'POST' | 'DELETE' | 'PATCH';
  body?: unknown;
  /** Multipart — ne pas JSON.stringify ni forcer Content-Type. */
  formData?: FormData;
  auth?: boolean;
  signal?: AbortSignal;
  timeoutMs?: number;
};

export async function send<T>(
  path: string,
  dataSchema: z.ZodType<T>,
  options: HttpOptions = {},
): Promise<T> {
  const { apiUrl } = getConfig();
  const url = `${apiUrl.replace(/\/$/, '')}${path}`;
  const isMultipart = options.formData !== undefined;
  const headers: Record<string, string> = {
    Accept: 'application/json',
  };
  if (!isMultipart) {
    headers['Content-Type'] = 'application/json';
  }

  if (options.auth !== false) {
    const accessToken = await getAccessToken();
    if (accessToken) {
      headers.Authorization = `Bearer ${accessToken}`;
    }
  }

  const timeoutMs = options.timeoutMs ?? TIMEOUT_MS;
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
  timeoutId.unref?.();
  if (options.signal) {
    if (options.signal.aborted) {
      controller.abort();
    } else {
      options.signal.addEventListener('abort', () => controller.abort());
    }
  }

  let body: BodyInit | undefined;
  if (isMultipart) {
    body = options.formData;
  } else if (options.body !== undefined) {
    body = JSON.stringify(options.body);
  }

  let res: Response;
  try {
    res = await fetch(url, {
      method: options.method ?? 'GET',
      headers,
      body,
      signal: controller.signal,
    });
  } catch (error) {
    if (controller.signal.aborted && !options.signal?.aborted) {
      throw new ApiError(0, 'timeout', 'La requête a expiré');
    }
    throw new ApiError(0, 'network', 'Impossible de joindre le serveur');
  } finally {
    clearTimeout(timeoutId);
  }

  let json: unknown = null;
  try {
    json = await res.json();
  } catch {
    json = null;
  }

  const envelope = envelopeSchema(z.unknown()).safeParse(json);

  if (!res.ok) {
    if (envelope.success && envelope.data.error) {
      throw new ApiError(res.status, envelope.data.error.code, envelope.data.error.message);
    }
    throw new ApiError(res.status, 'internal', 'Une erreur interne est survenue');
  }

  const parsed = envelopeSchema(dataSchema).safeParse(json);
  if (!parsed.success || parsed.data.data === undefined) {
    throw new ApiError(res.status, 'internal', 'Une erreur interne est survenue');
  }

  return parsed.data.data;
}

export { ApiError };
