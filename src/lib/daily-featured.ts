/** Jour de l’année (1–366) — pour une « idée du jour » stable côté client. */
export function dayOfYear(date: Date = new Date()): number {
  const start = Date.UTC(date.getFullYear(), 0, 0);
  const now = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
  return Math.floor((now - start) / 86_400_000);
}

export type FeaturedKind = 'figure' | 'book' | 'post';

const SLOTS: FeaturedKind[] = ['figure', 'book', 'post'];

/** Alterne Héros → Livre → Discussion selon le jour. */
export function dailyFeaturedSlot(date: Date = new Date()): FeaturedKind {
  return SLOTS[(dayOfYear(date) - 1) % SLOTS.length];
}

export function pickDailyIndex(length: number, date: Date = new Date()): number {
  if (length <= 0) return 0;
  return (dayOfYear(date) - 1) % length;
}
