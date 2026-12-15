import { useLocalSearchParams } from 'expo-router';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { usePrescriptions } from '@/api/queries';
import { AppText } from '@/components/ui/AppText';
import { Icon } from '@/components/ui/Icon';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { Skeleton, SkeletonGroup } from '@/components/ui/Skeleton';
import { StateView } from '@/components/ui/StateView';
import { formatLongDate } from '@/lib/format';
import type { Theme } from '@/theme/buildTheme';
import { useThemedStyles } from '@/theme/ThemeProvider';

import { DoseSchedule } from './DoseSchedule';
import { daysLeft, scheduleFor } from './schedule';

/** Deep link: tapzacare://prescription/rx1 */
export function PrescriptionDetailScreen() {
  const styles = useThemedStyles(makeStyles);
  const { t } = useTranslation();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data, isLoading, isError, refetch } = usePrescriptions();
  const rx = data?.find((p) => p.id === id);
  const schedule = useMemo(() => (rx ? scheduleFor([rx]) : null), [rx]);

  if (isLoading) {
    return (
      <View style={styles.root}>
        <ScreenHeader title={t('rx.title')} back />
        <SkeletonGroup>
          <View style={styles.scroll}>
            <Skeleton height={96} radius={16} />
            {[0, 1, 2].map((i) => (
              <Skeleton key={i} height={120} radius={16} />
            ))}
          </View>
        </SkeletonGroup>
      </View>
    );
  }
  if (isError || !rx || !schedule) {
    return (
      <View style={styles.root}>
        <ScreenHeader title={t('rx.title')} back />
        <StateView
          kind={isError ? 'error' : 'empty'}
          title={isError ? t('rx.error') : t('rx.empty')}
          actionLabel={isError ? t('common.retry') : undefined}
          onAction={isError ? () => void refetch() : undefined}
        />
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <ScreenHeader title={rx.diagnosis ?? t('rx.title')} subtitle={`${rx.doctorName} · ${formatLongDate(rx.issuedAt)}`} back />
      <ScrollView contentContainerStyle={styles.scroll}>
        <Animated.View entering={FadeInDown.duration(280)} style={styles.meds}>
          {rx.medicines.map((m) => {
            const left = daysLeft(rx, m);
            return (
              <View key={m.id} style={styles.med}>
                <Icon name="medical" size={18} color="primary" />
                <View style={styles.flex}>
                  <AppText variant="bodyStrong">{m.name}</AppText>
                  <AppText variant="label" color="textSecondary">
                    {t('rx.forDays', { dose: m.dose, days: m.days })} · {m.timing.map((x) => t(`rx.${x}`)).join(', ')}
                  </AppText>
                </View>
                <AppText variant="caption" color={left > 0 ? 'success' : 'textSecondary'}>
                  {left > 0 ? t('rx.daysLeft', { count: left }) : t('rx.completed')}
                </AppText>
              </View>
            );
          })}
          <View style={styles.clinic}>
            <Icon name="business-outline" size={16} color="textSecondary" />
            <AppText variant="caption" color="textSecondary">
              {rx.clinicName}
            </AppText>
          </View>
        </Animated.View>
        <Animated.View entering={FadeInDown.delay(80).duration(280)}>
          <DoseSchedule schedule={schedule} />
        </Animated.View>
      </ScrollView>
    </View>
  );
}

const makeStyles = (t: Theme) =>
  StyleSheet.create({
    root: { flex: 1, backgroundColor: t.colors.background },
    scroll: { padding: t.spacing.lg, gap: t.spacing.xl, paddingBottom: t.spacing.huge },
    meds: {
      padding: t.spacing.lg,
      borderRadius: t.radius.lg,
      backgroundColor: t.colors.surface,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: t.colors.border,
      gap: t.spacing.md,
    },
    med: { flexDirection: 'row', alignItems: 'center', gap: t.spacing.md },
    flex: { flex: 1 },
    clinic: { flexDirection: 'row', alignItems: 'center', gap: t.spacing.xs, paddingTop: t.spacing.sm, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: t.colors.divider },
  });
