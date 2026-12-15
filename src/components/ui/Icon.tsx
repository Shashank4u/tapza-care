import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';

import type { ThemeColors } from '@/theme/buildTheme';
import { useTheme } from '@/theme/ThemeProvider';

type IonName = ComponentProps<typeof Ionicons>['name'];

/**
 * Config sends icon names as plain strings. Unknown names render a neutral
 * dot instead of crashing or showing Ionicons' "?" glyph.
 */
export function isIconName(name: string): name is IonName {
  return name in Ionicons.glyphMap;
}

export function Icon({
  name,
  size = 22,
  color = 'textPrimary',
  rawColor,
}: {
  name: string;
  size?: number;
  color?: keyof ThemeColors;
  /** Escape hatch when the colour was already resolved from the theme. */
  rawColor?: string;
}) {
  const theme = useTheme();
  const glyph: IonName = isIconName(name) ? name : 'ellipse-outline';
  return <Ionicons name={glyph} size={size} color={rawColor ?? theme.colors[color]} accessibilityElementsHidden importantForAccessibility="no" />;
}
