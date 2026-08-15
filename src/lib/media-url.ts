import { getConfig } from '@/config';

/** Résout une URL média relative `/media/...` vers l’API courante. */
export function resolveMediaUrl(url?: string | null): string | null {
  const value = url?.trim();
  if (!value) {
    return null;
  }
  if (/^(https?:|file:|content:|data:)/i.test(value)) {
    return value;
  }
  const base = getConfig().apiUrl.replace(/\/$/, '');
  return `${base}${value.startsWith('/') ? value : `/${value}`}`;
}
