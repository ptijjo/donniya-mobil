import { resolveMediaUrl } from '@/lib/media-url';

jest.mock('@/config', () => ({
  getConfig: () => ({
    apiUrl: 'http://127.0.0.1:9090',
    appEnv: 'development',
    deepLinkScheme: 'donniya',
  }),
}));

describe('resolveMediaUrl', () => {
  it('préfixe les chemins /media vers l’API', () => {
    expect(resolveMediaUrl('/media/avatars/u1.webp?v=1')).toBe(
      'http://127.0.0.1:9090/media/avatars/u1.webp?v=1',
    );
  });

  it('laisse les URL absolues intactes', () => {
    expect(resolveMediaUrl('https://cdn.example.com/a.webp')).toBe(
      'https://cdn.example.com/a.webp',
    );
  });

  it('retourne null si vide', () => {
    expect(resolveMediaUrl('')).toBeNull();
    expect(resolveMediaUrl(null)).toBeNull();
  });
});
