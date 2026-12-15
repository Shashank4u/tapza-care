import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { Theme } from '@/theme/buildTheme';
import { useThemedStyles } from '@/theme/ThemeProvider';
import { TAP_TARGET } from '@/theme/tokens';

import { AppText } from './AppText';
import { Icon } from './Icon';
import { PressableScale } from './PressableScale';

/** Plain, calm header for non-home screens. */
export function ScreenHeader({ title, subtitle, back }: { title: string; subtitle?: string; back?: boolean }) {
  const insets = useSafeAreaInsets();
  const styles = useThemedStyles(makeStyles);
  return (
    <View style={[styles.wrap, { paddingTop: insets.top + 8 }]}>
      {back ? (
        <PressableScale
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
          accessibilityLabel="Back"
          style={styles.back}
          hitSlop={8}
        >
          <Icon name="chevron-back" size={26} />
        </PressableScale>
      ) : null}
      <View style={styles.titles}>
        <AppText variant="headline" accessibilityRole="header" numberOfLines={2}>
          {title}
        </AppText>
        {subtitle ? (
          <AppText color="textSecondary" numberOfLines={2}>
            {subtitle}
          </AppText>
        ) : null}
      </View>
    </View>
  );
}

const makeStyles = (t: Theme) =>
  StyleSheet.create({
    wrap: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: t.spacing.lg,
      paddingBottom: t.spacing.md,
      backgroundColor: t.colors.background,
      gap: t.spacing.xs,
    },
    back: { width: TAP_TARGET, height: TAP_TARGET, alignItems: 'center', justifyContent: 'center', marginLeft: -t.spacing.sm },
    titles: { flex: 1 },
  });
