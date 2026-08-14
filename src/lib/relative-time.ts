/** Durée relative courte en français (affichage profil / fil). */
export function formatRelativeFr(iso: string, now = Date.now()): string {
  const then = Date.parse(iso);
  if (Number.isNaN(then)) return '';

  const diffSec = Math.round((now - then) / 1000);
  if (diffSec < 60) return 'à l’instant';
  const diffMin = Math.round(diffSec / 60);
  if (diffMin < 60) return `il y a ${diffMin} min`;
  const diffH = Math.round(diffMin / 60);
  if (diffH < 24) return `il y a ${diffH} h`;
  const diffD = Math.round(diffH / 24);
  if (diffD < 30) return `il y a ${diffD} j`;
  const diffM = Math.round(diffD / 30);
  if (diffM < 12) return `il y a ${diffM} mois`;
  const diffY = Math.round(diffM / 12);
  return `il y a ${diffY} an${diffY > 1 ? 's' : ''}`;
}
