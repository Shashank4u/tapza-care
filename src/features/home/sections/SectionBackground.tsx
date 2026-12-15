import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import type { SectionBackground as Bg } from '@/api/types';
import { resolveColorToken, type ThemeColors } from '@/theme/buildTheme';
import { withAlpha } from '@/theme/color';
import { useTheme } from '@/theme/ThemeProvider';

/**
 * Parses "160deg|#a,#b,#c" or "#a,#b". Returns null when any stop is not a
 * colour so the caller can fall back to a solid band.
 */
export function parseGradient(value: string, colors: ThemeColors): { colors: [string, string, ...string[]]; start: { x: number; y: number }; end: { x: number; y: number } } | null {
  const [maybeAngle, maybeStops] = value.includes('|') ? value.split('|') : [null, value];
  const stops = (maybeStops ?? '').split(',').map((c) => resolveColorToken(c, colors));
  if (stops.length < 2 || stops.some((c) => !c)) return null;
  const deg = maybeAngle ? parseFloat(maybeAngle) : 180;
  // CSS angles: 0deg points up, 90deg right, 180deg down.
  const rad = ((Number.isFinite(deg) ? deg : 180) * Math.PI) / 180;
  const dx = Math.sin(rad) / 2;
  const dy = -Math.cos(rad) / 2;
  return {
    colors: stops as [string, string, ...string[]],
    start: { x: 0.5 - dx, y: 0.5 - dy },
    end: { x: 0.5 + dx, y: 0.5 + dy },
  };
}

/** Fills its parent absolutely with the section's configured background. */
export function SectionBackground({ background, imageOverlay }: { background: Bg; imageOverlay?: boolean }) {
  const theme = useTheme();
  const [imageFailed, setImageFailed] = useState(false);
  const fallback = theme.colors.background;

  if (background.kind === 'gradient') {
    const g = parseGradient(background.value, theme.colors);
    if (g) return <LinearGradient pointerEvents="none" colors={g.colors} start={g.start} end={g.end} style={StyleSheet.absoluteFill} />;
    return <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: fallback }]} />;
  }

  if (background.kind === 'image' && !imageFailed) {
    return (
      <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: theme.colors.primarySoft }]}>
        <Image
          source={{ uri: background.value }}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          transition={300}
          cachePolicy="memory-disk"
          onError={() => setImageFailed(true)}
        />
        {imageOverlay ? (
          // Bottom-weighted scrim: the photo stays visible up top, text below stays readable.
          <LinearGradient
            colors={[withAlpha(theme.colors.shadow, 0.05), withAlpha(theme.colors.shadow, 0.35), withAlpha(theme.colors.shadow, 0.78)]}
            locations={[0, 0.4, 1]}
            style={StyleSheet.absoluteFill}
          />
        ) : null}
      </View>
    );
  }

  const color = background.kind === 'color' ? resolveColorToken(background.value, theme.colors) : undefined;
  // Image failed → primary band keeps white hero text readable.
  const solid = color ?? (background.kind === 'image' ? theme.colors.primary : fallback);
  return <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: solid }]} />;
}
