import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { FlatList, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown, LinearTransition } from 'react-native-reanimated';
import { useShallow } from 'zustand/react/shallow';

import { AppText } from '@/components/ui/AppText';
import { Avatar } from '@/components/ui/Avatar';
import { Icon } from '@/components/ui/Icon';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { StateView } from '@/components/ui/StateView';
import { formatInr, formatLongDate, formatTime } from '@/lib/format';
import type { Theme } from '@/theme/buildTheme';
import { useThemedStyles } from '@/theme/ThemeProvider';

import { selectVisibleBookings, useBookingStore, type LocalBooking } from './bookingStore';

export function VisitsScreen() {
  const styles = useThemedStyles(makeStyles);
  const { t } = useTranslation();
  const bookings = useBookingStore(useShallow(selectVisibleBookings));
  const sorted = [...bookings].sort((a, b) => a.startsAt.localeCompare(b.startsAt));

  return (
    <View style={styles.root}>
      <ScreenHeader title={t('visits.title')} />
      {sorted.length === 0 ? (
        <StateView kind="empty" icon="calendar-outline" title={t('visits.empty')} body={t('visits.emptyHint')} actionLabel={t('visits.book')} onAction={() => router.push('/doctors')} />
      ) : (
        <FlatList
          data={sorted}
          keyExtractor={(b) => b.localId}
          contentContainerStyle={styles.list}
          renderItem={({ item, index }) => <VisitCard booking={item} index={index} />}
        />
      )}
    </View>
  );
}

function VisitCard({ booking, index }: { booking: LocalBooking; index: number }) {
  const styles = useThemedStyles(makeStyles);
  const { t } = useTranslation();
  const pending = booking.status === 'pending';
  return (
    <Animated.View entering={FadeInDown.delay(index * 40).duration(260)} layout={LinearTransition} style={styles.card}>
      <View style={styles.dateCol}>
        <AppText variant="caption" color="primary">
          {formatLongDate(booking.startsAt).split(',')[0]}
        </AppText>
        <AppText variant="headline" color="primary">
          {new Date(booking.startsAt).getDate()}
        </AppText>
      </View>
      <View style={styles.flex}>
        <AppText variant="bodyStrong" numberOfLines={1}>
          {booking.doctorName}
        </AppText>
        <AppText variant="label" color="textSecondary" numberOfLines={1}>
          {booking.serviceName ?? booking.specialty} · {formatTime(booking.startsAt)}
        </AppText>
        <View style={[styles.pill, pending ? styles.pillPending : styles.pillOk]}>
          <Icon name={pending ? 'hourglass-outline' : 'checkmark-circle'} size={14} color={pending ? 'warning' : 'success'} />
          <AppText variant="caption" color={pending ? 'warning' : 'success'}>
            {pending ? t('visits.pending') : `${t('visits.confirmed')} · ${booking.serverId ?? ''}`}
          </AppText>
        </View>
      </View>
      <View style={styles.right}>
        <Avatar name={booking.doctorName} size={40} />
        <AppText variant="label" color="textSecondary">
          {formatInr(booking.feeInr)}
        </AppText>
      </View>
    </Animated.View>
  );
}

const makeStyles = (t: Theme) =>
  StyleSheet.create({
    root: { flex: 1, backgroundColor: t.colors.background },
    list: { padding: t.spacing.lg, gap: t.spacing.md },
    card: {
      flexDirection: 'row',
      gap: t.spacing.md,
      padding: t.spacing.lg,
      borderRadius: t.radius.lg,
      backgroundColor: t.colors.surface,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: t.colors.border,
      alignItems: 'center',
    },
    dateCol: {
      width: 56,
      alignItems: 'center',
      paddingVertical: t.spacing.sm,
      borderRadius: t.radius.md,
      backgroundColor: t.colors.primarySoft,
    },
    flex: { flex: 1, gap: t.spacing.xxs },
    right: { alignItems: 'center', gap: t.spacing.xs },
    pill: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: t.spacing.xs,
      alignSelf: 'flex-start',
      paddingHorizontal: t.spacing.sm,
      paddingVertical: t.spacing.xxs,
      borderRadius: t.radius.pill,
      marginTop: t.spacing.xs,
    },
    pillPending: { backgroundColor: t.colors.accentSoft },
    pillOk: { backgroundColor: t.colors.successSoft },
  });
