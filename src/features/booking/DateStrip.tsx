import { memo } from 'react';
import { useTranslation } from 'react-i18next';
import { FlatList, StyleSheet } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { PressableScale } from '@/components/ui/PressableScale';
import { isSameDay, nextDays, toDateKey } from '@/lib/dates';
import { formatDay } from '@/lib/format';
import type { Theme } from '@/theme/buildTheme';
import { useThemedStyles } from '@/theme/ThemeProvider';

const DAYS = nextDays(14);

export const DateStrip = memo(function DateStrip({ selected, onSelect }: { selected: string | null; onSelect: (key: string) => void }) {
  const styles = useThemedStyles(makeStyles);
  const { t } = useTranslation();
  const today = new Date();
  return (
    <FlatList
      horizontal
      data={DAYS}
      keyExtractor={(d) => toDateKey(d)}
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}
      renderItem={({ item, index }) => {
        const key = toDateKey(item);
        const active = key === selected;
        const f = formatDay(item);
        const top = isSameDay(item, today) ? t('common.today') : index === 1 ? t('common.tomorrow') : f.weekday;
        return (
          <PressableScale
            hapticOnPress
            onPress={() => onSelect(key)}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            accessibilityLabel={`${top} ${f.day} ${f.month}`}
            style={[styles.day, active && styles.dayActive]}
          >
            <AppText variant="caption" color={active ? 'onPrimary' : 'textSecondary'} numberOfLines={1} maxFontSizeMultiplier={1.3}>
              {top}
            </AppText>
            <AppText variant="headline" color={active ? 'onPrimary' : 'textPrimary'} maxFontSizeMultiplier={1.3}>
              {f.day}
            </AppText>
            <AppText variant="caption" color={active ? 'onPrimary' : 'textSecondary'} maxFontSizeMultiplier={1.3}>
              {f.month}
            </AppText>
          </PressableScale>
        );
      }}
    />
  );
});

const makeStyles = (t: Theme) =>
  StyleSheet.create({
    row: { paddingHorizontal: t.spacing.lg, gap: t.spacing.sm },
    day: {
      width: 72,
      paddingVertical: t.spacing.md,
      alignItems: 'center',
      borderRadius: t.radius.lg,
      backgroundColor: t.colors.surface,
      borderWidth: 1,
      borderColor: t.colors.border,
      gap: t.spacing.xxs,
    },
    dayActive: { backgroundColor: t.colors.primary, borderColor: t.colors.primary },
  });
