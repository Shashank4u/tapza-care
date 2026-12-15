import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, LinearTransition } from 'react-native-reanimated';

import { useSlots } from '@/api/queries';
import type { Slot } from '@/api/types';
import { AppText } from '@/components/ui/AppText';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { Button } from '@/components/ui/Button';
import { PressableScale } from '@/components/ui/PressableScale';
import { Skeleton, SkeletonGroup } from '@/components/ui/Skeleton';
import { StateView } from '@/components/ui/StateView';
import { addDays, fromDateKey, toDateKey } from '@/lib/dates';
import { formatInr, formatLongDate, formatTime } from '@/lib/format';
import type { Theme } from '@/theme/buildTheme';
import { useThemedStyles } from '@/theme/ThemeProvider';
import { TAP_TARGET } from '@/theme/tokens';

type Period = 'morning' | 'afternoon' | 'evening';

export function groupSlots(slots: Slot[]): { period: Period; slots: Slot[] }[] {
  const groups: Record<Period, Slot[]> = { morning: [], afternoon: [], evening: [] };
  for (const s of slots) {
    const h = new Date(s.startsAt).getHours();
    groups[h < 12 ? 'morning' : h < 16 ? 'afternoon' : 'evening'].push(s);
  }
  return (Object.keys(groups) as Period[]).filter((p) => groups[p].length).map((period) => ({ period, slots: groups[period] }));
}

interface Props {
  doctorId: string;
  feeInr: number;
  date: string | null;
  selectedSlotId: string | null;
  onSelectSlot: (slot: Slot) => void;
  onChangeDate: (key: string) => void;
  onConfirm: () => void;
  onClose: () => void;
}

export function SlotSheet({ doctorId, feeInr, date, selectedSlotId, onSelectSlot, onChangeDate, onConfirm, onClose }: Props) {
  const styles = useThemedStyles(makeStyles);
  const { t } = useTranslation();
  const { data, isLoading, isError, refetch, isFetching } = useSlots(doctorId, date);
  const groups = useMemo(() => groupSlots(data ?? []), [data]);
  const hasOpen = (data ?? []).some((s) => s.available);

  let body;
  if (isLoading) {
    body = (
      <SkeletonGroup>
        <View style={styles.content}>
          {[0, 1].map((g) => (
            <View key={g} style={styles.group}>
              <Skeleton width={90} height={16} />
              <View style={styles.grid}>
                {[0, 1, 2, 3, 4, 5].map((i) => (
                  <Skeleton key={i} width="31%" height={TAP_TARGET} radius={12} />
                ))}
              </View>
            </View>
          ))}
        </View>
      </SkeletonGroup>
    );
  } else if (isError) {
    body = <StateView compact kind="error" title={t('booking.slotsError')} body={t('common.checkConnection')} actionLabel={t('common.retry')} onAction={() => void refetch()} />;
  } else if (!hasOpen) {
    const next = date ? toDateKey(addDays(fromDateKey(date), 1)) : null;
    body = (
      <StateView
        compact
        kind="empty"
        icon="calendar-clear-outline"
        title={t('booking.noSlots')}
        body={t('booking.noSlotsHint')}
        actionLabel={next ? t('booking.tryNextDay') : undefined}
        onAction={next ? () => onChangeDate(next) : undefined}
      />
    );
  } else {
    body = (
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {groups.map((g) => (
          <Animated.View key={g.period} entering={FadeIn.duration(220)} layout={LinearTransition} style={styles.group}>
            <AppText variant="label" color="textSecondary">
              {t(`booking.${g.period}`)}
            </AppText>
            <View style={styles.grid}>
              {g.slots.map((s) => {
                const active = s.id === selectedSlotId;
                return (
                  <PressableScale
                    key={s.id}
                    disabled={!s.available}
                    hapticOnPress
                    onPress={() => onSelectSlot(s)}
                    accessibilityState={{ selected: active, disabled: !s.available }}
                    accessibilityLabel={formatTime(s.startsAt)}
                    style={[styles.slot, active && styles.slotActive, !s.available && styles.slotTaken]}
                  >
                    <AppText
                      variant="label"
                      color={active ? 'onPrimary' : s.available ? 'textPrimary' : 'textSecondary'}
                      style={!s.available && styles.strike}
                      maxFontSizeMultiplier={1.3}
                    >
                      {formatTime(s.startsAt)}
                    </AppText>
                  </PressableScale>
                );
              })}
            </View>
          </Animated.View>
        ))}
      </ScrollView>
    );
  }

  return (
    <BottomSheet
      visible={!!date}
      onClose={onClose}
      accessibilityLabel={t('booking.pickSlot')}
      header={
        <View>
          <AppText variant="title" accessibilityRole="header">
            {t('booking.pickSlot')}
          </AppText>
          <AppText color="textSecondary">
            {date ? formatLongDate(fromDateKey(date)) : ''}
            {isFetching && !isLoading ? ' · …' : ''}
          </AppText>
        </View>
      }
      footer={
        <View style={styles.footer}>
          <Button
            label={selectedSlotId ? t('booking.confirm', { amount: formatInr(feeInr) }) : t('booking.selectTime')}
            onPress={onConfirm}
            disabled={!selectedSlotId}
            icon={selectedSlotId ? 'checkmark-circle' : undefined}
          />
          <AppText variant="caption" color="textSecondary" align="center">
            {t('booking.payAtClinic')}
          </AppText>
        </View>
      }
    >
      {body}
    </BottomSheet>
  );
}

const makeStyles = (t: Theme) =>
  StyleSheet.create({
    content: { paddingHorizontal: t.spacing.xl, paddingBottom: t.spacing.lg, gap: t.spacing.xl },
    group: { gap: t.spacing.sm },
    grid: { flexDirection: 'row', flexWrap: 'wrap', gap: t.spacing.sm },
    slot: {
      width: '31.5%',
      minHeight: TAP_TARGET,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: t.radius.md,
      borderWidth: 1,
      borderColor: t.colors.border,
      backgroundColor: t.colors.surface,
    },
    slotActive: { backgroundColor: t.colors.primary, borderColor: t.colors.primary },
    slotTaken: { backgroundColor: t.colors.muted, borderColor: t.colors.muted },
    strike: { textDecorationLine: 'line-through' },
    footer: { gap: t.spacing.sm },
  });
