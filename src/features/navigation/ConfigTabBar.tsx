import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { ScreenKey, TabConfig } from '@/api/types';
import { AppText } from '@/components/ui/AppText';
import { Icon } from '@/components/ui/Icon';
import { PressableScale } from '@/components/ui/PressableScale';
import { useLayoutConfig } from '@/config/ConfigProvider';
import { DEFAULT_TABS } from '@/config/validateConfig';
import type { Theme } from '@/theme/buildTheme';
import { useTheme, useThemedStyles } from '@/theme/ThemeProvider';
import { TAP_TARGET } from '@/theme/tokens';

const ROUTE_FOR: Record<ScreenKey, string> = {
  home: 'index',
  bookings: 'bookings',
  prescriptions: 'prescriptions',
  profile: 'profile',
};

/** Tab labels from config are English; localise the known screens. */
const I18N_LABEL: Record<ScreenKey, string> = {
  home: 'tabs.home',
  bookings: 'visits.title',
  prescriptions: 'rx.title',
  profile: 'profile.title',
};

export function ConfigTabBar({ state, navigateToTab }: BottomTabBarProps) {
  const { config } = useLayoutConfig();
  const insets = useSafeAreaInsets();
  const styles = useThemedStyles(makeStyles);
  const tabs: TabConfig[] = config?.tabs ?? DEFAULT_TABS;
  const activeRoute = state.routes[state.index]?.name;

  return (
    <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, 8) }]} accessibilityRole="tablist">
      {tabs.map((tab) => {
        const routeName = ROUTE_FOR[tab.screen];
        const route = state.routes.find((r) => r.name === routeName);
        if (!route) return null;
        const focused = activeRoute === routeName;
        return (
          <TabButton
            key={tab.id}
            tab={tab}
            focused={focused}
            onPress={() => {
              if (!focused) navigateToTab(route.key);
            }}
          />
        );
      })}
    </View>
  );
}

function TabButton({ tab, focused, onPress }: { tab: TabConfig; focused: boolean; onPress: () => void }) {
  const theme = useTheme();
  const styles = useThemedStyles(makeStyles);
  const { t, i18n } = useTranslation();
  const progress = useSharedValue(focused ? 1 : 0);
  useEffect(() => {
    progress.set(withSpring(focused ? 1 : 0, theme.motion.spring));
  }, [focused, progress, theme.motion.spring]);
  const pill = useAnimatedStyle(() => ({
    opacity: progress.value,
    transform: [{ scaleX: 0.6 + progress.value * 0.4 }],
  }));

  // Prefer the admin's label in English; translate for hi/te.
  const label = i18n.language === 'en' ? tab.label : t(I18N_LABEL[tab.screen], { defaultValue: tab.label });
  const icon = focused ? tab.icon : `${tab.icon}-outline`;

  return (
    <PressableScale
      onPress={onPress}
      hapticOnPress
      accessibilityRole="tab"
      accessibilityState={{ selected: focused }}
      accessibilityLabel={label}
      style={styles.tab}
    >
      <View style={styles.iconWrap}>
        <Animated.View style={[styles.pill, pill]} />
        <Icon name={icon} size={22} color={focused ? 'primary' : 'textSecondary'} />
      </View>
      <AppText variant="caption" color={focused ? 'primary' : 'textSecondary'} numberOfLines={1} maxFontSizeMultiplier={1.3}>
        {label}
      </AppText>
    </PressableScale>
  );
}

const makeStyles = (t: Theme) =>
  StyleSheet.create({
    bar: {
      flexDirection: 'row',
      backgroundColor: t.colors.surface,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: t.colors.border,
      paddingTop: t.spacing.sm,
    },
    tab: { flex: 1, alignItems: 'center', justifyContent: 'center', minHeight: TAP_TARGET + 8, gap: t.spacing.xxs },
    iconWrap: { width: 60, height: 32, alignItems: 'center', justifyContent: 'center' },
    pill: { ...StyleSheet.absoluteFill, borderRadius: t.radius.pill, backgroundColor: t.colors.primarySoft },
  });
