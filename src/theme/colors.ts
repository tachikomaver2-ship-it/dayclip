/**
 * DayClip visual tokens — "Golden-hour travel film"
 * Dusk indigo base + warm amber accent (sunset on the road).
 * Avoids purple gradients, cream/terracotta, and SaaS card kits.
 */
export const colors = {
  bg: '#070B12',
  bgElevated: '#0E1520',
  surface: '#141C28',
  surfaceElevated: '#1B2533',
  border: 'rgba(232, 214, 184, 0.10)',
  borderStrong: 'rgba(232, 214, 184, 0.22)',
  text: '#F3EDE3',
  textSecondary: '#B7C0CC',
  textMuted: '#7A8798',
  /** Golden hour — primary accent */
  accent: '#E8A05C',
  accentSoft: 'rgba(232, 160, 92, 0.14)',
  accentDeep: '#C47A35',
  /** Soft sea/sky secondary */
  sea: '#6AA8A0',
  seaSoft: 'rgba(106, 168, 160, 0.16)',
  success: '#6BCB8E',
  warning: '#E0A23A',
  danger: '#E06B6B',
  onAccent: '#1A1208',
  filmEdge: 'rgba(243, 237, 227, 0.08)',
  glow: 'rgba(232, 160, 92, 0.28)',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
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
