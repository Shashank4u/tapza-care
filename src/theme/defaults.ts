import type { ConfigTheme, ThemePalette } from '@/api/types';

/**
 * Fallback palette used when the config is missing or a colour is invalid.
 * This is the only file (besides mock data) allowed to contain colour literals.
 */
export const FALLBACK_THEME: ConfigTheme = {
  primary: '#0F766E',
  secondary: '#E6F4F1',
  background: '#F7F8F6',
  surface: '#FFFFFF',
  textPrimary: '#14201E',
  textSecondary: '#55625F',
  accent: '#F59E0B',
  festival: { name: '', greeting: '', bannerImageUrl: '' },
};

export const FALLBACK_DARK: ThemePalette = {
  primary: '#2DD4BF',
  secondary: '#16302C',
  background: '#0D1413',
  surface: '#16201E',
  textPrimary: '#ECF3F1',
  textSecondary: '#A3B3AF',
  accent: '#FBBF24',
};

/** Status colours are semantic, not brand: same on every festival. */
export const STATUS_COLORS = {
  light: { success: '#15803D', danger: '#B42318', warning: '#B45309', white: '#FFFFFF', black: '#000000' },
  dark: { success: '#4ADE80', danger: '#F87171', warning: '#FBBF24', white: '#FFFFFF', black: '#000000' },
} as const;
