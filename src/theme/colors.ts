/**
 * DayClip tokens — OLED dark + vintage analog gold
 * Sourced from ui-ux-pro-max (Dark Mode OLED + Vintage Analog),
 * corrected away from pink/Inter short-video defaults.
 */
export const colors = {
  bg: '#050505',
  bgElevated: '#0C0C0C',
  surface: '#121212',
  surfaceElevated: '#1A1A1A',
  border: 'rgba(245, 196, 81, 0.12)',
  borderStrong: 'rgba(247, 244, 239, 0.18)',
  text: '#F7F4EF',
  textSecondary: '#A8A29E',
  textMuted: '#78716C',
  accent: '#F5C451',
  accentSoft: 'rgba(245, 196, 81, 0.14)',
  accentDeep: '#D4A017',
  sea: '#3D9B8F',
  seaSoft: 'rgba(61, 155, 143, 0.16)',
  success: '#4ADE80',
  warning: '#FBBF24',
  danger: '#EF4444',
  onAccent: '#1C1408',
  filmEdge: 'rgba(247, 244, 239, 0.08)',
  glow: 'rgba(245, 196, 81, 0.22)',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
  xxxl: 64,
} as const;

export const radii = {
  sm: 10,
  md: 14,
  lg: 20,
  xl: 28,
  pill: 999,
} as const;

export const fonts = {
  display: 'NotoSerifSC_600SemiBold',
  displayBold: 'NotoSerifSC_700Bold',
  body: 'DMSans_400Regular',
  bodyMedium: 'DMSans_500Medium',
  bodySemi: 'DMSans_600SemiBold',
  bodyBold: 'DMSans_700Bold',
} as const;
