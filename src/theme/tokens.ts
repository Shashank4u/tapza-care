/**
 * Non-colour design tokens. Colours come from the remote config
 * (see buildTheme); spacing, radii and type sizes live here so every
 * component reads from one scale.
 */

export const spacing = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  huge: 48,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  pill: 999,
} as const;

/**
 * Type scale tuned for older readers: body starts at 16.
 * Font scaling from the OS is respected (allowFontScaling stays on);
 * `maxScale` caps it only where layout would otherwise break.
 */
export const typography = {
  caption: { fontSize: 12, lineHeight: 16, fontWeight: '500' },
  label: { fontSize: 14, lineHeight: 20, fontWeight: '600' },
  body: { fontSize: 16, lineHeight: 22, fontWeight: '400' },
  bodyStrong: { fontSize: 16, lineHeight: 22, fontWeight: '600' },
  title: { fontSize: 18, lineHeight: 24, fontWeight: '700' },
  headline: { fontSize: 22, lineHeight: 28, fontWeight: '700' },
  display: { fontSize: 28, lineHeight: 34, fontWeight: '800' },
} as const;

export type TypeVariant = keyof typeof typography;

/** Minimum tap target (dp). Brief asks for 44; we use 48 (Android guidance). */
export const TAP_TARGET = 48;

export const motion = {
  fast: 180,
  normal: 280,
  slow: 450,
  spring: { damping: 18, stiffness: 180, mass: 0.9 },
} as const;
