// Dark, cinema-style design tokens for the whole app.
// Kept separate from the Expo template theme so our screens have one source of truth.

export const theme = {
  colors: {
    bg: '#0A0A0C',
    bgSoft: '#0F1014',
    surface: '#15161B',
    surfaceAlt: '#1E2027',
    border: '#2A2D36',
    borderSoft: '#1F222A',
    text: '#F4F5F7',
    textDim: '#A2A8B4',
    textFaint: '#6B7280',
    brand: '#E50914',
    brandDark: '#B0060F',
    brandSoft: 'rgba(229, 9, 20, 0.16)',
    gold: '#F2C14E',
    green: '#4ADE80',
    white: '#FFFFFF',
    black: '#000000',
    overlay: 'rgba(0, 0, 0, 0.55)',
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    xxl: 32,
    xxxl: 48,
  },
  radius: {
    sm: 6,
    md: 10,
    lg: 14,
    xl: 20,
    pill: 999,
  },
} as const;

export type Theme = typeof theme;

// Reusable gradients (expo-linear-gradient expects tuples with at least two stops).
export const heroGradient = [
  'rgba(10, 10, 12, 0.10)',
  'rgba(10, 10, 12, 0.35)',
  'rgba(10, 10, 12, 0.82)',
  '#0A0A0C',
] as const;

export const cardGradient = ['transparent', 'rgba(0, 0, 0, 0.72)'] as const;
