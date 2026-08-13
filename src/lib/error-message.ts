import { isApiError } from '@/api/errors';

export function errorMessage(error: unknown, fallback = 'Une erreur interne est survenue'): string {
  if (isApiError(error)) {
    return error.message;
  }
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return fallback;
}

export function errorCode(error: unknown): string | undefined {
  return isApiError(error) ? error.code : undefined;
}
