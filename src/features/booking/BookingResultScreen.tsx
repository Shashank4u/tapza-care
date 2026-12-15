import { router, useLocalSearchParams } from 'expo-router';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, BackHandler, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui/AppText';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { toDateKey } from '@/lib/dates';
import { formatInr, formatLongDate, formatTime } from '@/lib/format';
import type { Theme } from '@/theme/buildTheme';
import { useTheme, useThemedStyles } from '@/theme/ThemeProvider';

import { useBookingStore } from './bookingStore';
import { SuccessMark } from './SuccessMark';

/**
 * Shown immediately after "Confirm" (optimistic). Watches the booking in the
 * store and updates in place when the server answers.
 */
export function BookingResultScreen() {
  const theme = useTheme();
  const styles = useThemedStyles(makeStyles);
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const { id } = useLocalSearchParams<{ id: string }>();
  const booking = useBookingStore((s) => s.bookings.find((b) => b.localId === id));
  const dismissFailed = useBookingStore((s) => s.dismissFailed);

  const goHome = () => {
    if (booking?.status === 'failed') dismissFailed(booking.localId);
    router.dismissTo('/');
  };

  // Hardware back from a finished booking returns home, not into the sheet.
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      goHome();
      return true;
    });
    return () => sub.remove();
  });

  if (!booking) {
    return (
      <View style={[styles.root, styles.center]}>
        <Button label={t('booking.backHome')} onPress={() => router.dismissTo('/')} />
      </View>
    );
  }

  const failed = booking.status === 'failed';
  const time = `${formatLongDate(booking.startsAt)}, ${formatTime(booking.startsAt)}`;
  const title = failed ? (booking.failure === 'conflict' ? t('booking.conflictTitle') : t('booking.failedTitle')) : t('booking.booked');
  const body = failed ? (booking.failure === 'conflict' ? t('booking.conflictBody', { time: formatTime(booking.startsAt) }) : t('booking.failedBody')) : null;

  const pickAnother = () => {
    dismissFailed(booking.localId);
    router.replace({ pathname: '/doctor/[id]', params: { id: booking.doctorId, date: toDateKey(new Date(booking.startsAt)) } });
  };

  return (
    <View style={[styles.root, { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 16 }]}>
      <View style={styles.center}>
        <SuccessMark tone={failed ? 'error' : booking.status === 'pending' ? 'pending' : 'success'} />
        <Animated.View key={booking.status} entering={FadeIn.duration(250)} style={styles.texts} accessibilityLiveRegion="assertive">
          <AppText variant="display" align="center" accessibilityRole="header">
            {title}
          </AppText>
          {body ? (
            <AppText color="textSecondary" align="center">
              {body}
            </AppText>
          ) : (
            <View style={styles.statusRow}>
              {booking.status === 'pending' ? <ActivityIndicator size="small" color={theme.colors.primary} /> : <Icon name="shield-checkmark" size={18} color="success" />}
              <AppText variant="label" color={booking.status === 'pending' ? 'textSecondary' : 'success'}>
                {booking.status === 'pending' ? t('booking.confirming') : t('booking.confirmedId', { id: booking.serverId })}
              </AppText>
            </View>
          )}
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(250).duration(350)} style={[styles.card, failed && styles.cardFailed]}>
          <Avatar name={booking.doctorName} size={48} />
          <View style={styles.flex}>
            <AppText variant="bodyStrong">{booking.doctorName}</AppText>
            <AppText variant="label" color="textSecondary">
              {booking.serviceName ?? booking.specialty}
            </AppText>
            <View style={styles.statusRow}>
              <Icon name="calendar-outline" size={16} color="primary" />
              <AppText variant="label" style={failed && styles.strike}>
                {time}
              </AppText>
            </View>
          </View>
          <AppText variant="bodyStrong" color="primary">
            {formatInr(booking.feeInr)}
          </AppText>
        </Animated.View>
      </View>

      <View style={styles.actions}>
        {failed ? (
          <Button label={t('booking.pickAnother')} icon="time-outline" onPress={pickAnother} />
        ) : (
          <Button
            label={t('booking.viewVisits')}
            onPress={() => {
              router.dismissTo('/');
              router.navigate('/bookings');
            }}
          />
        )}
        <Button label={t('booking.backHome')} variant="ghost" onPress={goHome} />
      </View>
    </View>
  );
}

const makeStyles = (t: Theme) =>
  StyleSheet.create({
    root: { flex: 1, backgroundColor: t.colors.background, paddingHorizontal: t.spacing.xl, justifyContent: 'space-between' },
    center: { alignItems: 'center', gap: t.spacing.lg },
    texts: { alignItems: 'center', gap: t.spacing.sm },
    statusRow: { flexDirection: 'row', alignItems: 'center', gap: t.spacing.sm },
    card: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: t.spacing.md,
      alignSelf: 'stretch',
      padding: t.spacing.lg,
      borderRadius: t.radius.lg,
      backgroundColor: t.colors.surface,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: t.colors.border,
    },
    cardFailed: { opacity: 0.7 },
    flex: { flex: 1, gap: t.spacing.xxs },
    strike: { textDecorationLine: 'line-through' },
    actions: { gap: t.spacing.sm },
  });
