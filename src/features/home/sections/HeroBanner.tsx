import { router, type Href } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import Animated, { Extrapolation, interpolate, useAnimatedStyle } from 'react-native-reanimated';

import type { SectionConfig } from '@/api/types';
import { AppText } from '@/components/ui/AppText';
import { Icon } from '@/components/ui/Icon';
import { PressableScale } from '@/components/ui/PressableScale';
import type { Theme } from '@/theme/buildTheme';
import { useTheme, useThemedStyles } from '@/theme/ThemeProvider';
import { TAP_TARGET } from '@/theme/tokens';

import { useHomeScroll } from '../HomeScrollContext';
import { Diyas } from './Diyas';
import type { HeroItem } from './parseItems';
import { SectionBackground } from './SectionBackground';
import { localizedTitle } from './SectionShell';

const HERO_HEIGHT = 230;

/**
 * Full-width card. The background moves at 40% of scroll speed (parallax)
 * and stretches on overscroll; text stays anchored.
 */
export function HeroBanner({ section, items }: { section: SectionConfig; items: HeroItem[] }) {
  const theme = useTheme();
  const styles = useThemedStyles(makeStyles);
  const { t, i18n } = useTranslation();
  const scroll = useHomeScroll();
  const item = items[0] ?? {};

  const bgStyle = useAnimatedStyle(() => {
    const y = scroll ? scroll.scrollY.value : 0;
    return {
      transform: [
        { translateY: interpolate(y, [-200, 0, HERO_HEIGHT], [-60, 0, HERO_HEIGHT * 0.4], Extrapolation.CLAMP) },
        { scale: interpolate(y, [-200, 0], [1.35, 1.08], Extrapolation.CLAMP) },
      ],
    };
  });
  const contentStyle = useAnimatedStyle(() => {
    const y = scroll ? scroll.scrollY.value : 0;
    return { opacity: interpolate(y, [0, HERO_HEIGHT * 0.7], [1, 0.2], Extrapolation.CLAMP) };
  });

  const hour = new Date().getHours();
  const greeting = theme.festival.greeting || t(hour < 12 ? 'greeting.morning' : hour < 17 ? 'greeting.afternoon' : 'greeting.evening');
  // Festival banner image (if any) wins over the section background.
  const background = theme.festival.bannerImageUrl
    ? { kind: 'image' as const, value: theme.festival.bannerImageUrl }
    : section.background;

  return (
    <View style={styles.outer}>
      <View style={styles.card}>
        <Animated.View style={[StyleSheet.absoluteFill, bgStyle]}>
          <SectionBackground background={background} imageOverlay />
        </Animated.View>
        {item.decoration === 'diyas' ? <Diyas /> : null}
        <Animated.View style={[styles.content, contentStyle]}>
          {theme.isFestival ? (
            <View style={styles.festivalChip}>
              <Icon name="sparkles" size={14} color="onAccent" />
              <AppText variant="caption" color="onAccent">
                {theme.festival.name}
              </AppText>
            </View>
          ) : null}
          <AppText variant="label" style={styles.onImageMuted} numberOfLines={2}>
            {greeting}
          </AppText>
          <AppText variant="display" style={styles.onImage} numberOfLines={2} accessibilityRole="header">
            {localizedTitle(section, i18n.language)}
          </AppText>
          {item.subtitle ? (
            <AppText style={styles.onImageMuted} numberOfLines={2}>
              {item.subtitle}
            </AppText>
          ) : null}
          {item.ctaLabel && item.ctaRoute ? (
            <PressableScale
              hapticOnPress
              onPress={() => router.push(item.ctaRoute as Href)}
              accessibilityLabel={item.ctaLabel}
              style={styles.cta}
            >
              <AppText variant="bodyStrong" color="primary">
                {item.ctaLabel}
              </AppText>
              <Icon name="arrow-forward" size={18} color="primary" />
            </PressableScale>
          ) : null}
        </Animated.View>
      </View>
    </View>
  );
}

const makeStyles = (t: Theme) =>
  StyleSheet.create({
    outer: { paddingHorizontal: t.spacing.lg, paddingTop: t.spacing.sm, paddingBottom: t.spacing.lg },
    card: {
      minHeight: HERO_HEIGHT,
      borderRadius: t.radius.xl,
      overflow: 'hidden',
      backgroundColor: t.colors.primary,
      justifyContent: 'flex-end',
    },
    content: { padding: t.spacing.xl, gap: t.spacing.xs },
    onImage: { color: t.colors.onImage },
    onImageMuted: { color: t.colors.onImage, opacity: 0.92 },
    festivalChip: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: t.spacing.xs,
      alignSelf: 'flex-start',
      backgroundColor: t.colors.accent,
      paddingHorizontal: t.spacing.sm,
      paddingVertical: t.spacing.xxs,
      borderRadius: t.radius.pill,
      marginBottom: t.spacing.xs,
    },
    cta: {
      marginTop: t.spacing.md,
      alignSelf: 'flex-start',
      flexDirection: 'row',
      alignItems: 'center',
      gap: t.spacing.sm,
      minHeight: TAP_TARGET,
      paddingHorizontal: t.spacing.xl,
      borderRadius: t.radius.pill,
      backgroundColor: t.colors.surface,
    },
  });
