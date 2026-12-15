import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { RefreshControl, ScrollView, StyleSheet, Switch, View } from 'react-native';
import Animated, { FadeInDown, useAnimatedStyle, useDerivedValue, withTiming } from 'react-native-reanimated';
import { useShallow } from 'zustand/react/shallow';

import { usePrescriptions } from '@/api/queries';
import type { Prescription } from '@/api/types';
import { AppText } from '@/components/ui/AppText';
import { Icon } from '@/components/ui/Icon';
import { PressableScale } from '@/components/ui/PressableScale';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { Skeleton, SkeletonGroup } from '@/components/ui/Skeleton';
import { StateView } from '@/components/ui/StateView';
import { formatLongDate } from '@/lib/format';
import { useSettings } from '@/state/settingsStore';
import type { Theme } from '@/theme/buildTheme';
import { useTheme, useThemedStyles } from '@/theme/ThemeProvider';

import { DoseSchedule } from './DoseSchedule';
import { useDoseStore } from './doseStore';
import { disableReminders, enableReminders } from './reminders';
import { daysBetween } from '@/lib/dates';

import { countDoses, courseEnd, isActive, scheduleFor } from './schedule';

export function PrescriptionsScreen() {
  const theme = useTheme();
  const styles = useThemedStyles(makeStyles);
  const { t } = useTranslation();
  const { data, isLoading, isError, refetch, isRefetching } = usePrescriptions();
  const taken = useDoseStore(useShallow((s) => s.taken));

  const active = useMemo(() => (data ?? []).filter((rx) => isActive(rx)), [data]);
  const schedule = useMemo(() => scheduleFor(active), [active]);
  const counts = countDoses(schedule, taken);

  if (isLoading) return <PrescriptionsSkeleton />;

  return (
    <View style={styles.root}>
      <ScreenHeader title={t('rx.title')} />
      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => void refetch()} tintColor={theme.colors.primary} colors={[theme.colors.primary]} />}
      >
        {isError ? (
          <StateView kind="error" title={t('rx.error')} body={t('common.checkConnection')} actionLabel={t('common.retry')} onAction={() => void refetch()} />
        ) : (data ?? []).length === 0 ? (
          <StateView kind="empty" icon="document-text-outline" title={t('rx.empty')} body={t('rx.emptyHint')} />
        ) : (
          <>
            {counts.total > 0 ? (
              <Animated.View entering={FadeInDown.duration(300)} style={styles.section}>
                <TodayProgress taken={counts.taken} total={counts.total} />
                <RemindersToggle prescriptions={active} />
                <DoseSchedule schedule={schedule} />
              </Animated.View>
            ) : null}
            <View style={styles.section}>
              <AppText variant="title" accessibilityRole="header">
                {t('rx.prescriptions')}
              </AppText>
              {(data ?? []).map((rx, i) => (
                <PrescriptionCard key={rx.id} rx={rx} index={i} />
              ))}
            </View>
          </>
        )}
      </ScrollView>
    </View>
  );
}

function TodayProgress({ taken, total }: { taken: number; total: number }) {
  const styles = useThemedStyles(makeStyles);
  const { t } = useTranslation();
  const ratio = total ? taken / total : 0;
  const width = useDerivedValue(() => withTiming(ratio, { duration: 400 }), [ratio]);
  const bar = useAnimatedStyle(() => ({ width: `${width.value * 100}%` }));
  const done = taken === total;
  return (
    <View style={styles.progressCard} accessible accessibilityLabel={`${t('rx.today')}: ${t('rx.takenOf', { taken, total })}`}>
      <View style={styles.progressTop}>
        <AppText variant="title" color="onPrimary">
          {t('rx.today')}
        </AppText>
        <AppText variant="headline" color="onPrimary">
          {taken}/{total}
        </AppText>
      </View>
      <View style={styles.track}>
        <Animated.View style={[styles.fill, bar]} />
      </View>
      <AppText variant="label" color="onPrimary">
        {done ? t('rx.allDone') : t('rx.takenOf', { taken, total })}
      </AppText>
    </View>
  );
}

function RemindersToggle({ prescriptions }: { prescriptions: Prescription[] }) {
  const theme = useTheme();
  const styles = useThemedStyles(makeStyles);
  const { t } = useTranslation();
  const enabled = useSettings((s) => s.remindersEnabled);
  const setEnabled = useSettings((s) => s.setRemindersEnabled);
  const [denied, setDenied] = useState(false);

  const onChange = async (value: boolean) => {
    if (value) {
      const ok = await enableReminders(prescriptions).catch(() => false);
      setDenied(!ok);
      setEnabled(ok);
    } else {
      await disableReminders().catch(() => undefined);
      setEnabled(false);
    }
  };

  return (
    <View style={styles.reminder}>
      <Icon name="alarm-outline" size={22} color="primary" />
      <View style={styles.flex}>
        <AppText variant="bodyStrong">{t('rx.remindMe')}</AppText>
        {enabled || denied ? (
          <AppText variant="label" color={denied ? 'danger' : 'textSecondary'}>
            {denied ? t('rx.remindersDenied') : t('rx.remindersOn')}
          </AppText>
        ) : null}
      </View>
      <Switch
        value={enabled}
        onValueChange={(v) => void onChange(v)}
        accessibilityLabel={t('rx.remindMe')}
        trackColor={{ true: theme.colors.primary, false: theme.colors.border }}
        thumbColor={theme.colors.surface}
      />
    </View>
  );
}

function PrescriptionCard({ rx, index }: { rx: Prescription; index: number }) {
  const styles = useThemedStyles(makeStyles);
  const { t } = useTranslation();
  const active = isActive(rx);
  const left = Math.max(0, daysBetween(new Date(), courseEnd(rx)));
  return (
    <Animated.View entering={FadeInDown.delay(index * 60).duration(280)}>
      <PressableScale
        hapticOnPress
        onPress={() => router.push({ pathname: '/prescription/[id]', params: { id: rx.id } })}
        accessibilityLabel={`${rx.doctorName}, ${formatLongDate(rx.issuedAt)}, ${t('rx.medicines', { count: rx.medicines.length })}`}
        style={styles.card}
      >
        <View style={styles.rxIcon}>
          <Icon name="document-text" size={24} color="primary" />
        </View>
        <View style={styles.flex}>
          <AppText variant="bodyStrong" numberOfLines={1}>
            {rx.diagnosis ?? rx.doctorName}
          </AppText>
          <AppText variant="label" color="textSecondary" numberOfLines={1}>
            {rx.doctorName} · {formatLongDate(rx.issuedAt)}
          </AppText>
          <View style={styles.metaRow}>
            <View style={[styles.tag, active ? styles.tagActive : styles.tagDone]}>
              <AppText variant="caption" color={active ? 'success' : 'textSecondary'}>
                {active ? t('rx.daysLeft', { count: left }) : t('rx.completed')}
              </AppText>
            </View>
            <AppText variant="caption" color="textSecondary">
              {t('rx.medicines', { count: rx.medicines.length })}
            </AppText>
          </View>
        </View>
        <Icon name="chevron-forward" size={20} color="textSecondary" />
      </PressableScale>
    </Animated.View>
  );
}

function PrescriptionsSkeleton() {
  const styles = useThemedStyles(makeStyles);
  const { t } = useTranslation();
  return (
    <View style={styles.root}>
      <ScreenHeader title={t('rx.title')} />
      <SkeletonGroup>
        <View style={styles.scroll}>
          <Skeleton height={112} radius={16} />
          {[0, 1, 2].map((i) => (
            <View key={i} style={[styles.card, styles.skeletonCard]}>
              <Skeleton width={48} height={48} radius={12} />
              <View style={styles.flex}>
                <Skeleton width="75%" height={18} />
                <Skeleton width="50%" height={14} />
              </View>
            </View>
          ))}
        </View>
      </SkeletonGroup>
    </View>
  );
}

const makeStyles = (t: Theme) =>
  StyleSheet.create({
    root: { flex: 1, backgroundColor: t.colors.background },
    scroll: { padding: t.spacing.lg, gap: t.spacing.xxl, paddingBottom: t.spacing.huge },
    section: { gap: t.spacing.md },
    flex: { flex: 1, gap: t.spacing.xxs },
    progressCard: { padding: t.spacing.xl, borderRadius: t.radius.xl, backgroundColor: t.colors.primary, gap: t.spacing.md },
    progressTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    track: { height: 10, borderRadius: t.radius.pill, backgroundColor: t.colors.primarySoft, overflow: 'hidden' },
    fill: { height: '100%', borderRadius: t.radius.pill, backgroundColor: t.colors.accent },
    reminder: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: t.spacing.md,
      padding: t.spacing.lg,
      borderRadius: t.radius.lg,
      backgroundColor: t.colors.surface,
      borderWidth: 1,
      borderColor: t.colors.border,
    },
    card: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: t.spacing.md,
      padding: t.spacing.lg,
      borderRadius: t.radius.lg,
      backgroundColor: t.colors.surface,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: t.colors.border,
    },
    skeletonCard: { marginTop: t.spacing.md },
    rxIcon: { width: 48, height: 48, borderRadius: t.radius.md, alignItems: 'center', justifyContent: 'center', backgroundColor: t.colors.primarySoft },
    metaRow: { flexDirection: 'row', alignItems: 'center', gap: t.spacing.sm, marginTop: t.spacing.xs },
    tag: { paddingHorizontal: t.spacing.sm, paddingVertical: t.spacing.xxs, borderRadius: t.radius.pill },
    tagActive: { backgroundColor: t.colors.successSoft },
    tagDone: { backgroundColor: t.colors.muted },
  });
