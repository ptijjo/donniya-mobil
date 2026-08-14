/**
 * Base visuelle Donniya (palette + valeurs produit).
 * Source unique — app connectée et auth.
 */
const dark = {
  /** Fond principal */
  surface: '#111111',
  /** Cartes / surfaces secondaires */
  card: '#1C1714',
  /** Texte principal */
  ink: '#F5F0E8',
  /** Or / accent principal */
  brand: '#C9A227',
  gold: '#C9A227',
  act: '#C9A227',
  /** Terre cuite */
  clay: '#A65335',
  /** Vert forêt */
  forest: '#315C4A',
  success: '#315C4A',
  /** Texte sur bouton or */
  brandFg: '#111111',
  goldFg: '#111111',
  brandDark: '#A65335',
  muted: '#A3988A',
  line: '#2A2420',
  danger: '#F97066',
} as const;

/** Palette unique — app + auth. */
export const colors = dark;

/** Alias conservé pour les écrans auth déjà branchés sur `night`. */
export const night = dark;

/** Valeurs produit (référence UI / copy). */
export const brandValues = [
  {
    id: 'respect',
    label: 'Respect',
    description: 'Écoute et bienveillance avant tout.',
  },
  {
    id: 'connaissance',
    label: 'Connaissance',
    description: 'S’informer avec des sources fiables.',
  },
  {
    id: 'echange',
    label: 'Échange',
    description: 'Débattre avec des idées, pas des attaques.',
  },
  {
    id: 'action',
    label: 'Action',
    description: 'Proposer, entreprendre et impacter.',
  },
  {
    id: 'unite',
    label: 'Unité',
    description: 'Avancer ensemble, dans la diversité.',
  },
] as const;

export const fonts = {
  sans: 'Manrope_400Regular',
  sansMedium: 'Manrope_500Medium',
  sansSemi: 'Manrope_600SemiBold',
  sansBold: 'Manrope_700Bold',
  serif: 'DMSerifDisplay_400Regular',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const radius = {
  md: 12,
  xl: 20,
  full: 999,
} as const;

export const tapMin = 44;

/** Accents discrets pour les cartes catégories (dérivés de la palette). */
export const categoryTints = [
  colors.gold,
  colors.clay,
  '#8B7355',
  '#6B5B4A',
  colors.forest,
  '#3D6B6B',
] as const;
