import { getConfig, resolveApiUrl } from '@/config';

describe('config', () => {
  it('lit EXPO_PUBLIC_API_URL', () => {
    const cfg = getConfig();
    expect(cfg.apiUrl).toBe('http://127.0.0.1:9090');
    expect(cfg.deepLinkScheme).toBe('donniya');
    expect(cfg.appEnv).toBe('development');
  });

  it('remplace localhost par l’hôte LAN Expo sur un appareil natif', () => {
    expect(
      resolveApiUrl('http://localhost:9090', {
        lanHost: '192.168.1.119',
        platform: 'android',
        isTest: false,
      }),
    ).toBe('http://192.168.1.119:9090');
  });

  it('laisse localhost inchangé sur le web et en tests', () => {
    expect(
      resolveApiUrl('http://localhost:9090', {
        lanHost: '192.168.1.119',
        platform: 'web',
        isTest: false,
      }),
    ).toBe('http://localhost:9090');
    expect(
      resolveApiUrl('http://127.0.0.1:9090', {
        lanHost: '192.168.1.119',
        platform: 'android',
        isTest: true,
      }),
    ).toBe('http://127.0.0.1:9090');
  });
});
