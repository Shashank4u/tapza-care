import { useQueryClient } from '@tanstack/react-query';
import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { useDoctor } from '@/api/queries';
import type { Slot } from '@/api/types';
import { AppText } from '@/components/ui/AppText';
import { Avatar } from '@/components/ui/Avatar';
import { Icon } from '@/components/ui/Icon';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { Skeleton, SkeletonGroup } from '@/components/ui/Skeleton';
import { StateView } from '@/components/ui/StateView';
import { formatInr } from '@/lib/format';
import type { Theme } from '@/theme/buildTheme';
import { useThemedStyles } from '@/theme/ThemeProvider';

import { bookSlot } from './bookSlot';
import { DateStrip } from './DateStrip';
import { SlotSheet } from './SlotSheet';

export function DoctorDetailScreen() {
  const styles = useThemedStyles(makeStyles);
  const { t } = useTranslation();
  const qc = useQueryClient();
  const params = useLocalSearchParams<{ id: string; service?: string; price?: string; date?: string }>();
  const { doctor, isLoading, isError, refetch } = useDoctor(params.id);
  const [date, setDate] = useState<string | null>(params.date ?? null);
  const [slot, setSlot] = useState<Slot | null>(null);

  const fee = params.price ? Number(params.price) : (doctor?.feeInr ?? 0);

  const selectDate = useCallback((key: string) => {
    setSlot(null);
    setDate(key);
  }, []);
  const closeSheet = useCallback(() => {
    setDate(null);
    setSlot(null);
  }, []);

  const confirm = () => {
    if (!doctor || !slot || !date) return;
    const localId = bookSlot(qc, {
      doctorId: doctor.id,
      doctorName: doctor.name,
      specialty: doctor.specialty,
      slotId: slot.id,
      startsAt: slot.startsAt,
      feeInr: fee,
      serviceName: params.service,
      dateKey: date,
    });
    closeSheet();
    router.push({ pathname: '/booking/[id]', params: { id: localId } });
  };

  if (isLoading) {
    return (
      <View style={styles.root}>
        <ScreenHeader title="" back />
        <SkeletonGroup>
          <View style={styles.pad}>
            <View style={styles.profileRow}>
              <Skeleton width={80} height={80} radius={40} />
              <View style={styles.flex}>
                <Skeleton width="80%" height={22} />
                <Skeleton width="50%" height={16} style={styles.gapTop} />
              </View>
            </View>
            <Skeleton height={96} radius={16} style={styles.gapTop} />
          </View>
        </SkeletonGroup>
      </View>
    );
  }

  if (isError || !doctor) {
    return (
      <View style={styles.root}>
        <ScreenHeader title="" back />
        <StateView
          kind={isError ? 'error' : 'empty'}
          title={isError ? t('common.somethingWrong') : t('doctors.empty')}
          body={isError ? t('common.checkConnection') : t('doctors.emptyHint')}
          actionLabel={isError ? t('common.retry') : undefined}
          onAction={isError ? () => void refetch() : undefined}
        />
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <ScreenHeader title={params.service ?? t('doctors.title')} back />
      <ScrollView contentContainerStyle={styles.scroll}>
        <Animated.View entering={FadeInDown.duration(320)} style={[styles.pad, styles.card]}>
          <View style={styles.profileRow}>
            <Avatar name={doctor.name} uri={doctor.photoUrl} size={80} />
            <View style={styles.flex}>
              <AppText variant="title">{doctor.name}</AppText>
              <AppText color="textSecondary">{doctor.specialty}</AppText>
              {doctor.experienceYears ? (
                <AppText variant="label" color="primary">
                  {t('doctors.years', { count: doctor.experienceYears })}
                </AppText>
              ) : null}
            </View>
          </View>
          <View style={styles.facts}>
            <Fact icon="language-outline" text={t('doctors.speaks', { languages: doctor.languages.join(', ') })} />
            {doctor.clinicName ? <Fact icon="location-outline" text={doctor.clinicName} /> : null}
            <Fact icon="wallet-outline" text={`${t('doctors.fee')}: ${formatInr(fee)}`} />
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(80).duration(320)} style={styles.section}>
          <AppText variant="title" style={styles.sectionTitle} accessibilityRole="header">
            {t('booking.pickDate')}
          </AppText>
          <DateStrip selected={date} onSelect={selectDate} />
        </Animated.View>
      </ScrollView>

      <SlotSheet
        doctorId={doctor.id}
        feeInr={fee}
        date={date}
        selectedSlotId={slot?.id ?? null}
        onSelectSlot={setSlot}
        onChangeDate={selectDate}
        onConfirm={confirm}
        onClose={closeSheet}
      />
    </View>
  );
}

function Fact({ icon, text }: { icon: string; text: string }) {
  const styles = useThemedStyles(makeStyles);
  return (
    <View style={styles.fact}>
      <Icon name={icon} size={18} color="primary" />
      <AppText style={styles.flex}>{text}</AppText>
    </View>
  );
}

const makeStyles = (t: Theme) =>
  StyleSheet.create({
    root: { flex: 1, backgroundColor: t.colors.background },
    scroll: { paddingBottom: t.spacing.huge, gap: t.spacing.xl },
    pad: { padding: t.spacing.lg },
    card: {
      marginHorizontal: t.spacing.lg,
      borderRadius: t.radius.xl,
      backgroundColor: t.colors.surface,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: t.colors.border,
      gap: t.spacing.lg,
    },
    profileRow: { flexDirection: 'row', alignItems: 'center', gap: t.spacing.lg },
    flex: { flex: 1 },
    gapTop: { marginTop: t.spacing.sm },
    facts: { gap: t.spacing.sm, paddingTop: t.spacing.md, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: t.colors.divider },
    fact: { flexDirection: 'row', alignItems: 'center', gap: t.spacing.sm },
    section: { gap: t.spacing.md },
    sectionTitle: { paddingHorizontal: t.spacing.lg },
  });
