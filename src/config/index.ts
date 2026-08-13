import Constants from 'expo-constants';
import { Platform } from 'react-native';
import { z } from 'zod';

const schema = z.object({
  apiUrl: z.string().url(),
  appEnv: z.enum(['development', 'preview', 'production']),
  deepLinkScheme: z.string().min(1),
});

export type AppConfig = z.infer<typeof schema>;

export type ResolveApiUrlOptions = {
  lanHost?: string;
  platform?: string;
  isTest?: boolean;
};

function lanHostFromExpo(): string | undefined {
  const hostUri = Constants.expoConfig?.hostUri;
  if (!hostUri) {
    return undefined;
  }
  const host = hostUri.replace(/^https?:\/\//, '').split('/')[0]?.split(':')[0];
  if (!host || host === 'localhost' || host === '127.0.0.1') {
    return undefined;
  }
  return host;
}

export function resolveApiUrl(raw: string, options: ResolveApiUrlOptions = {}): string {
  let parsed: URL;
  try {
    parsed = new URL(raw);
  } catch {
    throw new Error('EXPO_PUBLIC_API_URL invalide');
  }

  const isLoopback = parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1';
  const platform = options.platform ?? Platform.OS;
  const isTest = options.isTest ?? process.env.NODE_ENV === 'test';
  const lanHost = options.lanHost ?? lanHostFromExpo();

  if (isLoopback && !isTest && platform !== 'web' && lanHost) {
    parsed.hostname = lanHost;
  }

  return parsed.origin;
}

function readConfig(): AppConfig {
  const apiUrl = process.env.EXPO_PUBLIC_API_URL;
  if (!apiUrl) {
    throw new Error('EXPO_PUBLIC_API_URL est requise');
  }
  return schema.parse({
    apiUrl: resolveApiUrl(apiUrl),
    appEnv: process.env.EXPO_PUBLIC_APP_ENV ?? 'development',
    deepLinkScheme: process.env.EXPO_PUBLIC_DEEP_LINK_SCHEME ?? 'donniya',
  });
}

let cached: AppConfig | undefined;

export function getConfig(): AppConfig {
  if (!cached) {
    cached = readConfig();
  }
  return cached;
}
