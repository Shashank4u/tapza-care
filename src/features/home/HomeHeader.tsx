import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import Animated, { Extrapolation, interpolate, useAnimatedStyle, type SharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui/AppText';
import { Avatar } from '@/components/ui/Avatar';
import { Icon } from '@/components/ui/Icon';
import { PressableScale } from '@/components/ui/PressableScale';
import type { Theme } from '@/theme/buildTheme';
import { useThemedStyles } from '@/theme/ThemeProvider';
import { TAP_TARGET } from '@/theme/tokens';

export const GREETING_HEIGHT = 64;
export const SEARCH_HEIGHT = 64;

export function useHeaderHeight(): number {
  const insets = useSafeAreaInsets();
  return insets.top + GREETING_HEIGHT + SEARCH_HEIGHT;
}

/**
 * Collapsing header: the greeting row slides away and fades as you scroll,
 * the search bar pins, and a hairline + shadow fade in once content passes
 * under it. Transform/opacity only — no layout work per frame.
 */
export function HomeHeader({ scrollY }: { scrollY: SharedValue<number> }) {
  const insets = useSafeAreaInsets();
  const styles = useThemedStyles(makeStyles);
  const { t } = useTranslation();

  const container = useAnimatedStyle(() => ({
    transform: [{ translateY: -interpolate(scrollY.value, [0, GREETING_HEIGHT], [0, GREETING_HEIGHT], Extrapolation.CLAMP) }],
  }));
  const greeting = useAnimatedStyle(() => ({
    opacity: interpolate(scrollY.value, [0, GREETING_HEIGHT * 0.6], [1, 0], Extrapolation.CLAMP),
    transform: [{ scale: interpolate(scrollY.value, [0, GREETING_HEIGHT], [1, 0.94], Extrapolation.CLAMP) }],
  }));
  const divider = useAnimatedStyle(() => ({
    opacity: interpolate(scrollY.value, [GREETING_HEIGHT, GREETING_HEIGHT + 24], [0, 1], Extrapolation.CLAMP),
  }));

  return (
    <Animated.View style={[styles.wrap, { paddingTop: insets.top }, container]}>
      <Animated.View style={[styles.greetingRow, greeting]}>
        <View style={styles.greetingText}>
          <View style={styles.locationRow}>
            <Icon name="location" size={16} color="primary" />
            <AppText variant="label" numberOfLines={1} style={styles.flex}>
              {t('greeting.location')}
            </AppText>
          </View>
          <AppText variant="caption" color="textSecondary" numberOfLines={1}>
            {t('greeting.name')}
          </AppText>
        </View>
        <PressableScale onPress={() => router.push('/profile')} accessibilityLabel={t('profile.title')} style={styles.avatarBtn}>
          <Avatar name="Lakshmi Devi" size={40} />
        </PressableScale>
      </Animated.View>
      <View style={styles.searchRow}>
        <PressableScale
          onPress={() => router.push('/doctors')}
          pressedScale={0.99}
          accessibilityRole="search"
          accessibilityLabel={t('greeting.search')}
          style={styles.search}
        >
          <Icon name="search" size={20} color="textSecondary" />
          <AppText color="textSecondary" numberOfLines={1} style={styles.flex}>
            {t('greeting.search')}
          </AppText>
          <Icon name="mic-outline" size={20} color="primary" />
        </PressableScale>
      </View>
      <Animated.View style={[styles.divider, divider]} />
    </Animated.View>
  );
}

const makeStyles = (t: Theme) =>
  StyleSheet.create({
    wrap: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      zIndex: 10,
      backgroundColor: t.colors.background,
    },
    greetingRow: {
      height: GREETING_HEIGHT,
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: t.spacing.lg,
      gap: t.spacing.md,
    },
    greetingText: { flex: 1 },
    locationRow: { flexDirection: 'row', alignItems: 'center', gap: t.spacing.xs },
    flex: { flex: 1 },
    avatarBtn: { width: TAP_TARGET, height: TAP_TARGET, alignItems: 'center', justifyContent: 'center' },
    searchRow: { height: SEARCH_HEIGHT, paddingHorizontal: t.spacing.lg, justifyContent: 'center' },
    search: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: t.spacing.sm,
      minHeight: TAP_TARGET,
      paddingHorizontal: t.spacing.lg,
      borderRadius: t.radius.lg,
      backgroundColor: t.colors.surface,
      borderWidth: 1,
      borderColor: t.colors.border,
    },
    divider: { height: StyleSheet.hairlineWidth, backgroundColor: t.colors.border },
  });
