import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FlatList, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { useDoctors } from '@/api/queries';
import type { Doctor } from '@/api/types';
import { AppText } from '@/components/ui/AppText';
import { Avatar } from '@/components/ui/Avatar';
import { Icon } from '@/components/ui/Icon';
import { PressableScale } from '@/components/ui/PressableScale';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { Skeleton, SkeletonGroup } from '@/components/ui/Skeleton';
import { StateView } from '@/components/ui/StateView';
import { formatInr } from '@/lib/format';
import type { Theme } from '@/theme/buildTheme';
import { useThemedStyles } from '@/theme/ThemeProvider';
import { TAP_TARGET } from '@/theme/tokens';

export function DoctorsScreen() {
  const styles = useThemedStyles(makeStyles);
  const { t } = useTranslation();
  const params = useLocalSearchParams<{ specialty?: string }>();
  const [filter, setFilter] = useState<string | null>(params.specialty ?? null);
  const { data, isLoading, isError, refetch, isRefetching } = useDoctors();

  const specialties = useMemo(() => [...new Set((data ?? []).map((d) => d.specialty))], [data]);
  const list = useMemo(() => (data ?? []).filter((d) => !filter || d.specialty === filter), [data, filter]);

  let content;
  if (isLoading) {
    content = (
      <SkeletonGroup>
        <View style={styles.list}>
          {[0, 1, 2, 3].map((i) => (
            <View key={i} style={[styles.row, styles.card]}>
              <Skeleton width={56} height={56} radius={28} />
              <View style={styles.flex}>
                <Skeleton width="70%" height={18} />
                <Skeleton width="45%" height={14} style={styles.gap} />
              </View>
            </View>
          ))}
        </View>
      </SkeletonGroup>
    );
  } else if (isError) {
    content = <StateView kind="error" title={t('common.somethingWrong')} body={t('common.checkConnection')} actionLabel={t('common.retry')} onAction={() => void refetch()} />;
  } else if (list.length === 0) {
    content = (
      <StateView
        kind="empty"
        icon="people-outline"
        title={t('doctors.empty')}
        body={t('doctors.emptyHint')}
        actionLabel={filter ? t('doctors.allSpecialties') : t('common.retry')}
        onAction={() => (filter ? setFilter(null) : void refetch())}
      />
    );
  } else {
    content = (
      <FlatList
        data={list}
        keyExtractor={(d) => d.id}
        contentContainerStyle={styles.list}
        onRefresh={() => void refetch()}
        refreshing={isRefetching}
        renderItem={({ item, index }) => <DoctorRow doctor={item} index={index} />}
      />
    );
  }

  return (
    <View style={styles.root}>
      <ScreenHeader title={t('doctors.title')} back />
      {specialties.length > 1 ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters} style={styles.filterBar}>
          {[null, ...specialties].map((s) => {
            const active = s === filter;
            return (
              <PressableScale
                key={s ?? 'all'}
                hapticOnPress
                onPress={() => setFilter(s)}
                accessibilityState={{ selected: active }}
                accessibilityLabel={s ?? t('doctors.allSpecialties')}
                style={[styles.chip, active && styles.chipActive]}
              >
                <AppText variant="label" color={active ? 'onPrimary' : 'textPrimary'}>
                  {s ?? t('doctors.allSpecialties')}
                </AppText>
              </PressableScale>
            );
          })}
        </ScrollView>
      ) : null}
      {content}
    </View>
  );
}

function DoctorRow({ doctor, index }: { doctor: Doctor; index: number }) {
  const styles = useThemedStyles(makeStyles);
  const { t } = useTranslation();
  return (
    <Animated.View entering={FadeInDown.delay(Math.min(index, 6) * 50).duration(260)}>
      <PressableScale
        hapticOnPress
        onPress={() => router.push({ pathname: '/doctor/[id]', params: { id: doctor.id } })}
        accessibilityLabel={`${doctor.name}, ${doctor.specialty}, ${formatInr(doctor.feeInr)}`}
        style={[styles.row, styles.card]}
      >
        <Avatar name={doctor.name} uri={doctor.photoUrl} size={56} />
        <View style={styles.flex}>
          <AppText variant="bodyStrong" numberOfLines={1}>
            {doctor.name}
          </AppText>
          <AppText variant="label" color="textSecondary" numberOfLines={1}>
            {doctor.specialty} · {doctor.languages.slice(0, 3).join(', ')}
          </AppText>
          <AppText variant="label" color="primary">
            {formatInr(doctor.feeInr)} {t('common.perVisit')}
          </AppText>
        </View>
        <Icon name="chevron-forward" size={20} color="textSecondary" />
      </PressableScale>
    </Animated.View>
  );
}

const makeStyles = (t: Theme) =>
  StyleSheet.create({
    root: { flex: 1, backgroundColor: t.colors.background },
    filterBar: { flexGrow: 0 },
    filters: { paddingHorizontal: t.spacing.lg, gap: t.spacing.sm, paddingBottom: t.spacing.md },
    chip: {
      minHeight: TAP_TARGET - 4,
      paddingHorizontal: t.spacing.lg,
      borderRadius: t.radius.pill,
      justifyContent: 'center',
      backgroundColor: t.colors.surface,
      borderWidth: 1,
      borderColor: t.colors.border,
    },
    chipActive: { backgroundColor: t.colors.primary, borderColor: t.colors.primary },
    list: { padding: t.spacing.lg, gap: t.spacing.md },
    card: {
      padding: t.spacing.lg,
      borderRadius: t.radius.lg,
      backgroundColor: t.colors.surface,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: t.colors.border,
    },
    row: { flexDirection: 'row', alignItems: 'center', gap: t.spacing.md },
    flex: { flex: 1, gap: t.spacing.xxs },
    gap: { marginTop: t.spacing.sm },
  });
