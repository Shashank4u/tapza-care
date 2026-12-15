import { createContext, useContext, useEffect, useMemo, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';

import type { SectionConfig } from '@/api/types';
import { AppText } from '@/components/ui/AppText';
import { resolveColorToken, type Theme } from '@/theme/buildTheme';
import { contrastRatio, mix } from '@/theme/color';
import { useTheme, useThemedStyles } from '@/theme/ThemeProvider';

import { useHomeScroll } from '../HomeScrollContext';
import { revealKey, useRevealStore } from '../revealStore';
import { parseGradient, SectionBackground } from './SectionBackground';

/** Text colours that stay readable on this section's band. */
interface BandColors {
  fg: string;
  fgMuted: string;
}
const BandContext = createContext<BandColors | null>(null);

export function useBandColors(): BandColors {
  const theme = useTheme();
  return useContext(BandContext) ?? { fg: theme.colors.textPrimary, fgMuted: theme.colors.textSecondary };
}

/** Representative colour of a band, used to choose light or dark text. */
function bandBase(section: SectionConfig, theme: Theme): string {
  const { kind, value } = section.background;
  if (kind === 'color') return resolveColorToken(value, theme.colors) ?? theme.colors.background;
  if (kind === 'gradient') return parseGradient(value, theme.colors)?.colors[0] ?? theme.colors.background;
  return theme.colors.shadow; // images always get a scrim → light text
}

export function localizedTitle(section: SectionConfig, lang: string): string {
  return section.titleI18n?.[lang] ?? section.title;
}

interface Props {
  section: SectionConfig;
  children: ReactNode;
  /** Hero draws its own title; strips have none. */
  hideTitle?: boolean;
  /** Sections that handle their own inner padding (carousels bleed to the edge). */
  flush?: boolean;
  right?: ReactNode;
}

export function SectionShell({ section, children, hideTitle, flush, right }: Props) {
  const theme = useTheme();
  const styles = useThemedStyles(makeStyles);
  const { i18n } = useTranslation();
  const scroll = useHomeScroll();

  const band = useMemo<BandColors>(() => {
    const base = bandBase(section, theme);
    const dark = contrastRatio(base, theme.colors.textPrimary) >= 4.5;
    const fg = dark ? theme.colors.textPrimary : theme.colors.onImage;
    return { fg, fgMuted: mix(fg, base, 0.3) };
  }, [section, theme]);

  // Reveal once when the list reports this section as viewable.
  const key = revealKey(scroll?.version ?? 0, section.id);
  const delay = useRevealStore((st) => st.delays[key]);
  const progress = useSharedValue(scroll ? 0 : 1);
  useEffect(() => {
    if (delay === undefined) return;
    progress.set(withDelay(delay, withTiming(1, { duration: 520, easing: Easing.out(Easing.cubic) })));
  }, [delay, progress]);
  const reveal = useAnimatedStyle(() => ({
    opacity: progress.value,
    transform: [{ translateY: (1 - progress.value) * 28 }, { scale: 0.98 + progress.value * 0.02 }],
  }));

  const title = localizedTitle(section, i18n.language);
  return (
    <BandContext.Provider value={band}>
      <View style={styles.band}>
        <SectionBackground background={section.background} imageOverlay={section.background.kind === 'image'} />
        <Animated.View style={[styles.content, flush && styles.flush, reveal]}>
          {!hideTitle && title ? (
            <View style={[styles.header, flush && styles.headerFlush]}>
              <AppText variant="title" style={[styles.title, { color: band.fg }]} accessibilityRole="header">
                {title}
              </AppText>
              {right}
            </View>
          ) : null}
          {children}
        </Animated.View>
      </View>
    </BandContext.Provider>
  );
}

const makeStyles = (t: Theme) =>
  StyleSheet.create({
    band: { overflow: 'hidden' },
    content: { paddingHorizontal: t.spacing.lg, paddingVertical: t.spacing.xl },
    flush: { paddingHorizontal: 0 },
    header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: t.spacing.md, gap: t.spacing.sm },
    headerFlush: { paddingHorizontal: t.spacing.lg },
    title: { flex: 1 },
  });
