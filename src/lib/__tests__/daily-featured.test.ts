import { dayOfYear, dailyFeaturedSlot, pickDailyIndex } from '@/lib/daily-featured';

describe('daily-featured', () => {
  it('calcule un jour de l’année stable', () => {
    expect(dayOfYear(new Date(2026, 0, 1))).toBe(1);
    expect(dayOfYear(new Date(2026, 0, 14))).toBe(14);
  });

  it('alterne les formats selon le jour', () => {
    expect(dailyFeaturedSlot(new Date(2026, 0, 1))).toBe('figure');
    expect(dailyFeaturedSlot(new Date(2026, 0, 2))).toBe('book');
    expect(dailyFeaturedSlot(new Date(2026, 0, 3))).toBe('post');
    expect(dailyFeaturedSlot(new Date(2026, 0, 4))).toBe('figure');
  });

  it('choisit un index dans la liste', () => {
    expect(pickDailyIndex(5, new Date(2026, 0, 1))).toBe(0);
    expect(pickDailyIndex(0)).toBe(0);
  });
});
