import { router, type Href } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import type { SectionConfig } from '@/api/types';
import { AppText } from '@/components/ui/AppText';
import { Icon } from '@/components/ui/Icon';
import { PressableScale } from '@/components/ui/PressableScale';
import type { Theme } from '@/theme/buildTheme';
import { useThemedStyles } from '@/theme/ThemeProvider';

import type { QuickActionItem } from './parseItems';
import { SectionShell, useBandColors } from './SectionShell';

/** Four big, labelled tiles — the "I just want to do X" row for older users. */
export function QuickActions({ section, items }: { section: SectionConfig; items: QuickActionItem[] }) {
  const styles = useThemedStyles(makeStyles);
  return (
    <SectionShell section={section}>
      <View style={styles.grid}>
        {items.slice(0, 8).map((a) => (
          <Tile key={a.id} item={a} styles={styles} />
        ))}
      </View>
    </SectionShell>
  );
}

function Tile({ item, styles }: { item: QuickActionItem; styles: ReturnType<typeof makeStyles> }) {
  const band = useBandColors();
  return (
    <PressableScale
      hapticOnPress
      onPress={() => item.route && router.push(item.route as Href)}
      accessibilityLabel={item.label}
      style={styles.tile}
    >
      <View style={styles.iconBox}>
        <Icon name={item.icon} size={26} color="primary" />
      </View>
      <AppText variant="label" align="center" numberOfLines={2} style={{ color: band.fg }}>
        {item.label}
      </AppText>
    </PressableScale>
  );
}

const makeStyles = (t: Theme) =>
  StyleSheet.create({
    grid: { flexDirection: 'row', flexWrap: 'wrap', rowGap: t.spacing.lg },
    tile: { width: '25%', alignItems: 'center', gap: t.spacing.sm, paddingHorizontal: t.spacing.xxs },
    iconBox: {
      width: 60,
      height: 60,
      borderRadius: t.radius.lg,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: t.colors.primarySoft,
    },
  });
