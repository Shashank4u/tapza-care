import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeInDown, FadeOutUp, useReducedMotion } from 'react-native-reanimated';

import type { SectionConfig } from '@/api/types';
import { AppText } from '@/components/ui/AppText';
import { Icon } from '@/components/ui/Icon';
import type { Theme } from '@/theme/buildTheme';
import { useThemedStyles } from '@/theme/ThemeProvider';

import type { OfferItem } from './parseItems';
import { SectionShell, useBandColors } from './SectionShell';

const ROTATE_MS = 4500;

/** Thin band; rotates through messages if there are several. */
export function OfferStrip({ section, items }: { section: SectionConfig; items: OfferItem[] }) {
  const styles = useThemedStyles(makeStyles);
  const band = useBandColors();
  const reduced = useReducedMotion();
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (items.length < 2 || reduced) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % items.length), ROTATE_MS);
    return () => clearInterval(id);
  }, [items.length, reduced]);

  const item = items[index % items.length];
  if (!item) return null;
  return (
    <SectionShell section={section} hideTitle>
      <View style={styles.wrap} accessibilityRole="text" accessibilityLiveRegion="none">
        <Animated.View key={index} entering={FadeInDown.duration(300)} exiting={FadeOutUp.duration(200)} style={styles.row}>
          <Icon name={item.icon ?? 'pricetag'} size={18} rawColor={band.fg} />
          <AppText variant="label" style={[styles.text, { color: band.fg }]} numberOfLines={2}>
            {item.message}
          </AppText>
        </Animated.View>
      </View>
    </SectionShell>
  );
}

const makeStyles = (t: Theme) =>
  StyleSheet.create({
    wrap: { minHeight: 24, marginVertical: -t.spacing.sm, overflow: 'hidden', justifyContent: 'center' },
    row: { flexDirection: 'row', alignItems: 'center', gap: t.spacing.sm },
    text: { flex: 1 },
  });
