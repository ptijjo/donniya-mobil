import { formatRelativeFr } from '@/lib/relative-time';

describe('formatRelativeFr', () => {
  const now = Date.parse('2026-08-14T18:00:00Z');

  it('formate minutes, heures et jours', () => {
    expect(formatRelativeFr('2026-08-14T17:50:00Z', now)).toBe('il y a 10 min');
    expect(formatRelativeFr('2026-08-14T15:00:00Z', now)).toBe('il y a 3 h');
    expect(formatRelativeFr('2026-08-12T18:00:00Z', now)).toBe('il y a 2 j');
  });
});
