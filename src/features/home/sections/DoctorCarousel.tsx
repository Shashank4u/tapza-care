import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { FlatList, StyleSheet, View } from 'react-native';

import { useDoctors, useNextSlot } from '@/api/queries';
import type { Doctor, SectionConfig } from '@/api/types';
import { AppText } from '@/components/ui/AppText';
import { Avatar } from '@/components/ui/Avatar';
import { Icon } from '@/components/ui/Icon';
import { PressableScale } from '@/components/ui/PressableScale';
import { Skeleton } from '@/components/ui/Skeleton';
import { isSameDay } from '@/lib/dates';
import { formatInr, formatTime } from '@/lib/format';
import type { Theme } from '@/theme/buildTheme';
import { useThemedStyles } from '@/theme/ThemeProvider';

import type { DoctorRefItem } from './parseItems';
import { SectionShell, useBandColors } from './SectionShell';

const CARD_WIDTH = 232;

export function DoctorCarousel({ section, items }: { section: SectionConfig; items: DoctorRefItem[] }) {
  const styles = useThemedStyles(makeStyles);
  const { t } = useTranslation();
  const { data, isLoading, isError } = useDoctors();
  const band = useBandColors();

  // Keep config order; skip ids the API doesn't know.
  const doctors = (data ?? [])
    .filter((d) => items.some((i) => i.doctorId === d.id))
    .sort((a, b) => items.findIndex((i) => i.doctorId === a.id) - items.findIndex((i) => i.doctorId === b.id));

  // Failed/empty doctor fetch: hide the band rather than show a broken row.
  if (!isLoading && (isError || doctors.length === 0)) return null;

  const seeAll = (
    <PressableScale onPress={() => router.push('/doctors')} accessibilityLabel={t('home.seeAll')} style={styles.seeAll} hitSlop={8}>
      <AppText variant="label" style={{ color: band.fg }}>
        {t('home.seeAll')}
      </AppText>
      <Icon name="chevron-forward" size={16} rawColor={band.fg} />
    </PressableScale>
  );

  return (
    <SectionShell section={section} flush right={seeAll}>
      {isLoading ? (
        <View style={styles.row}>
          {[0, 1].map((i) => (
            <View key={i} style={[styles.card, styles.skeletonCard]}>
              <Skeleton width={56} height={56} radius={28} />
              <Skeleton width="80%" height={18} />
              <Skeleton width="55%" height={14} />
              <Skeleton width="70%" height={28} radius={14} />
            </View>
          ))}
        </View>
      ) : (
        <FlatList
          horizontal
          data={doctors}
          keyExtractor={(d) => d.id}
          renderItem={({ item }) => <DoctorCard doctor={item} styles={styles} />}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.row}
          snapToInterval={CARD_WIDTH + 12}
          decelerationRate="fast"
          initialNumToRender={3}
        />
      )}
    </SectionShell>
  );
}

function DoctorCard({ doctor, styles }: { doctor: Doctor; styles: ReturnType<typeof makeStyles> }) {
  const { t } = useTranslation();
  const next = useNextSlot(doctor.id);
  let slotLabel = t('home.checking');
  if (next.data) {
    const start = new Date(next.data.startsAt);
    const day = isSameDay(start, new Date()) ? t('common.today') : t('common.tomorrow');
    slotLabel = t('home.nextSlot', { time: `${day}, ${formatTime(start)}` });
  } else if (next.data === null || next.isError) {
    slotLabel = t('home.noSlotSoon');
  }
  return (
    <PressableScale
      hapticOnPress
      onPress={() => router.push({ pathname: '/doctor/[id]', params: { id: doctor.id } })}
      accessibilityLabel={`${doctor.name}, ${doctor.specialty}, ${slotLabel}`}
      style={styles.card}
    >
      <View style={styles.cardTop}>
        <Avatar name={doctor.name} uri={doctor.photoUrl} size={56} />
        <AppText variant="label" color="textSecondary">
          {formatInr(doctor.feeInr)}
        </AppText>
      </View>
      <View>
        <AppText variant="bodyStrong" numberOfLines={1}>
          {doctor.name}
        </AppText>
        <AppText variant="label" color="textSecondary" numberOfLines={1}>
          {doctor.specialty}
        </AppText>
      </View>
      <View style={[styles.slot, next.data ? styles.slotOpen : styles.slotNone]}>
        <Icon name="time-outline" size={14} color={next.data ? 'success' : 'textSecondary'} />
        <AppText variant="caption" color={next.data ? 'success' : 'textSecondary'} numberOfLines={1}>
          {slotLabel}
        </AppText>
      </View>
    </PressableScale>
  );
}

const makeStyles = (t: Theme) =>
  StyleSheet.create({
    row: { paddingHorizontal: t.spacing.lg, gap: t.spacing.md, flexDirection: 'row' },
    card: {
      width: CARD_WIDTH,
      padding: t.spacing.lg,
      gap: t.spacing.md,
      borderRadius: t.radius.lg,
      backgroundColor: t.colors.surface,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: t.colors.border,
    },
    skeletonCard: { gap: t.spacing.sm },
    cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
    slot: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: t.spacing.xs,
      alignSelf: 'flex-start',
      paddingHorizontal: t.spacing.sm,
      paddingVertical: t.spacing.xs,
      borderRadius: t.radius.pill,
    },
    slotOpen: { backgroundColor: t.colors.successSoft },
    slotNone: { backgroundColor: t.colors.muted },
    seeAll: { flexDirection: 'row', alignItems: 'center', gap: t.spacing.xxs, minHeight: 44, justifyContent: 'center' },
  });
