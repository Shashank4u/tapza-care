import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import type { SectionConfig } from '@/api/types';
import { AppText } from '@/components/ui/AppText';
import { Icon } from '@/components/ui/Icon';
import { PressableScale } from '@/components/ui/PressableScale';
import { formatInr } from '@/lib/format';
import type { Theme } from '@/theme/buildTheme';
import { useThemedStyles } from '@/theme/ThemeProvider';

import type { ServiceItem } from './parseItems';
import { SectionShell } from './SectionShell';

export function ServiceGrid({ section, items }: { section: SectionConfig; items: ServiceItem[] }) {
  const styles = useThemedStyles(makeStyles);
  const columns = section.columns === 3 ? 3 : 2;
  const width = columns === 3 ? '31.5%' : '48.4%';
  return (
    <SectionShell section={section}>
      <View style={styles.grid}>
        {items.map((s) => (
          <ServiceCard key={s.id} item={s} width={width} compact={columns === 3} styles={styles} />
        ))}
      </View>
    </SectionShell>
  );
}

function ServiceCard({
  item,
  width,
  compact,
  styles,
}: {
  item: ServiceItem;
  width: `${number}%`;
  compact: boolean;
  styles: ReturnType<typeof makeStyles>;
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const showImage = item.imageUrl && !imgFailed;
  const onPress = () => {
    if (item.doctorId) router.push({ pathname: '/doctor/[id]', params: { id: item.doctorId, service: item.name, price: String(item.priceInr) } });
    else router.push('/doctors');
  };
  return (
    <PressableScale
      hapticOnPress
      onPress={onPress}
      accessibilityLabel={`${item.name}, ${formatInr(item.priceInr)}${item.badge ? `, ${item.badge}` : ''}`}
      style={[styles.card, { width }]}
    >
      <View style={[styles.media, compact && styles.mediaCompact]}>
        {showImage ? (
          <Image
            source={{ uri: item.imageUrl }}
            style={StyleSheet.absoluteFill}
            contentFit="cover"
            transition={250}
            cachePolicy="memory-disk"
            onError={() => setImgFailed(true)}
          />
        ) : (
          <Icon name={item.icon ?? 'medkit'} size={compact ? 28 : 36} color="primary" />
        )}
        {item.badge ? (
          <View style={styles.badge}>
            <AppText variant="caption" color="onAccent" numberOfLines={1} maxFontSizeMultiplier={1.2}>
              {item.badge}
            </AppText>
          </View>
        ) : null}
      </View>
      <View style={styles.body}>
        <AppText variant={compact ? 'label' : 'bodyStrong'} numberOfLines={2}>
          {item.name}
        </AppText>
        <AppText variant="title" color="primary">
          {formatInr(item.priceInr)}
        </AppText>
      </View>
    </PressableScale>
  );
}

const makeStyles = (t: Theme) =>
  StyleSheet.create({
    grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: t.spacing.md },
    card: {
      backgroundColor: t.colors.surface,
      borderRadius: t.radius.lg,
      overflow: 'hidden',
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: t.colors.border,
    },
    media: {
      height: 104,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: t.colors.primarySoft,
    },
    mediaCompact: { height: 76 },
    badge: {
      position: 'absolute',
      top: t.spacing.sm,
      left: t.spacing.sm,
      backgroundColor: t.colors.accent,
      borderRadius: t.radius.pill,
      paddingHorizontal: t.spacing.sm,
      paddingVertical: t.spacing.xxs,
      maxWidth: '90%',
    },
    body: { padding: t.spacing.md, gap: t.spacing.xs, flexGrow: 1, justifyContent: 'space-between' },
  });
