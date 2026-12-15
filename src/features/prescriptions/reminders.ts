import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import { Platform } from 'react-native';

import type { DoseTiming, Prescription } from '@/api/types';
import i18n from '@/i18n';

import { DOSE_HOUR, scheduleFor, TIMINGS } from './schedule';

/**
 * Local medicine reminders: one daily notification per time of day that has
 * at least one active medicine, listing what to take. Re-scheduled whenever
 * prescriptions change, so finished courses stop reminding.
 */

const CHANNEL = 'medicine-reminders';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export async function enableReminders(prescriptions: Prescription[]): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  const perm = await Notifications.requestPermissionsAsync();
  if (!perm.granted) return false;
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(CHANNEL, {
      name: 'Medicine reminders',
      importance: AndroidImportance.HIGH,
    });
  }
  await rescheduleReminders(prescriptions);
  return true;
}

export async function rescheduleReminders(prescriptions: Prescription[]): Promise<void> {
  if (Platform.OS === 'web') return;
  await Notifications.cancelAllScheduledNotificationsAsync();
  const schedule = scheduleFor(prescriptions);
  await Promise.all(
    TIMINGS.filter((t) => schedule[t].length > 0).map((timing: DoseTiming) =>
      Notifications.scheduleNotificationAsync({
        content: {
          title: `${i18n.t(`rx.${timing}`)} · ${i18n.t('rx.today')}`,
          body: schedule[timing].map((d) => `${d.medicine.name} (${d.medicine.dose})`).join(', '),
          data: { url: 'tapzacare://prescriptions' },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DAILY,
          hour: DOSE_HOUR[timing],
          minute: 0,
          channelId: CHANNEL,
        },
      }),
    ),
  );
}

export async function disableReminders(): Promise<void> {
  if (Platform.OS === 'web') return;
  await Notifications.cancelAllScheduledNotificationsAsync();
}
