import { estimateReadingMinutes } from '@/lib/reading-time';

describe('estimateReadingMinutes', () => {
  it('estime au moins 1 minute', () => {
    expect(estimateReadingMinutes('')).toBe(1);
    expect(estimateReadingMinutes('un deux trois')).toBe(1);
  });

  it('compte ~200 mots par minute', () => {
    const words = Array.from({ length: 401 }, (_, i) => `mot${i}`).join(' ');
    expect(estimateReadingMinutes(words)).toBe(3);
  });
});
