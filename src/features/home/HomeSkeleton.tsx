import { StyleSheet, View } from 'react-native';

import { Skeleton, SkeletonGroup } from '@/components/ui/Skeleton';
import type { Theme } from '@/theme/buildTheme';
import { useThemedStyles } from '@/theme/ThemeProvider';

/** Mirrors the real home: hero card, offer band, 4 tiles, chips, 2×2 grid. */
export function HomeSkeleton() {
  const styles = useThemedStyles(makeStyles);
  return (
    <SkeletonGroup>
      <View style={styles.wrap} accessibilityLabel="Loading" accessible>
        <Skeleton height={230} radius={24} />
        <Skeleton height={40} radius={12} />
        <Skeleton width="55%" height={22} />
        <View style={styles.tiles}>
          {[0, 1, 2, 3].map((i) => (
            <View key={i} style={styles.tile}>
              <Skeleton width={60} height={60} radius={16} />
              <Skeleton width={56} height={12} />
            </View>
          ))}
        </View>
        <View style={styles.chips}>
          {[96, 84, 104].map((w, i) => (
            <Skeleton key={i} width={w} height={48} radius={999} />
          ))}
        </View>
        <View style={styles.grid}>
          {[0, 1].map((i) => (
            <View key={i} style={styles.card}>
              <Skeleton height={104} radius={16} />
              <Skeleton width="80%" height={16} />
              <Skeleton width="40%" height={20} />
            </View>
          ))}
        </View>
      </View>
    </SkeletonGroup>
  );
}

const makeStyles = (t: Theme) =>
  StyleSheet.create({
    wrap: { padding: t.spacing.lg, gap: t.spacing.xl },
    tiles: { flexDirection: 'row', justifyContent: 'space-between' },
    tile: { alignItems: 'center', gap: t.spacing.sm, width: '25%' },
    chips: { flexDirection: 'row', gap: t.spacing.sm },
    grid: { flexDirection: 'row', gap: t.spacing.md },
    card: { flex: 1, gap: t.spacing.sm },
  });
