import type { ConfigTheme, FestivalInfo, ThemePalette } from '@/api/types';

import { ensureContrast, isHexColor, mix, readableOn, withAlpha } from './color';
import { FALLBACK_DARK, FALLBACK_THEME, STATUS_COLORS } from './defaults';
import { motion, radius, spacing, typography } from './tokens';

export type ColorScheme = 'light' | 'dark';

export interface ThemeColors extends ThemePalette {
  onPrimary: string;
  onAccent: string;
  border: string;
  divider: string;
  muted: string;
  skeleton: string;
  scrim: string;
  primarySoft: string;
  accentSoft: string;
  success: string;
  successSoft: string;
  danger: string;
  dangerSoft: string;
  warning: string;
  shadow: string;
  /** Pure white/black for text placed on photos, always with a scrim. */
  onImage: string;
}

export interface Theme {
  scheme: ColorScheme;
  colors: ThemeColors;
  festival: FestivalInfo;
  isFestival: boolean;
  spacing: typeof spacing;
  radius: typeof radius;
  typography: typeof typography;
  motion: typeof motion;
}

const PALETTE_KEYS: (keyof ThemePalette)[] = [
  'primary',
  'secondary',
  'background',
  'surface',
  'textPrimary',
  'textSecondary',
  'accent',
];

function pickPalette(source: Partial<ThemePalette> | undefined, fallback: ThemePalette): ThemePalette {
  const out = { ...fallback };
  for (const key of PALETTE_KEYS) {
    const v = source?.[key];
    if (isHexColor(v)) out[key] = v;
  }
  return out;
}

/**
 * Turns the config palette into the full app theme.
 * - invalid colours fall back per-key
 * - text colours are nudged to reach WCAG AA on the background
 * - everything else (borders, soft fills, skeletons) is derived
 */
export function buildTheme(config: ConfigTheme | undefined, scheme: ColorScheme): Theme {
  const light = pickPalette(config, FALLBACK_THEME);
  const base =
    scheme === 'dark' ? pickPalette(config?.dark, FALLBACK_DARK) : light;
  const status = STATUS_COLORS[scheme];
  const towardsText = scheme === 'dark' ? status.white : status.black;

  const textPrimary = ensureContrast(base.textPrimary, base.background, towardsText, 7);
  const textSecondary = ensureContrast(base.textSecondary, base.surface, towardsText, 4.5);

  const colors: ThemeColors = {
    ...base,
    textPrimary,
    textSecondary,
    onPrimary: readableOn(base.primary, status.white, status.black),
    onAccent: readableOn(base.accent, status.white, status.black),
    border: mix(base.surface, base.textPrimary, scheme === 'dark' ? 0.18 : 0.1),
    divider: mix(base.surface, base.textPrimary, 0.06),
    muted: mix(base.background, base.textPrimary, 0.04),
    skeleton: mix(base.surface, base.textPrimary, scheme === 'dark' ? 0.14 : 0.08),
    scrim: withAlpha(status.black, 0.45),
    primarySoft: mix(base.surface, base.primary, scheme === 'dark' ? 0.22 : 0.1),
    accentSoft: mix(base.surface, base.accent, scheme === 'dark' ? 0.22 : 0.14),
    success: status.success,
    successSoft: mix(base.surface, status.success, 0.12),
    danger: status.danger,
    dangerSoft: mix(base.surface, status.danger, 0.1),
    warning: status.warning,
    shadow: status.black,
    onImage: status.white,
  };

  const festival = config?.festival ?? FALLBACK_THEME.festival;
  return {
    scheme,
    colors,
    festival,
    isFestival: festival.name.trim().length > 0,
    spacing,
    radius,
    typography,
    motion,
  };
}

/** Resolve "@primary"-style tokens used in config backgrounds. */
export function resolveColorToken(value: string, colors: ThemeColors): string | undefined {
  const v = value.trim();
  if (v.startsWith('@')) {
    const key = v.slice(1) as keyof ThemeColors;
    return colors[key];
  }
  return isHexColor(v) ? v : undefined;
}
