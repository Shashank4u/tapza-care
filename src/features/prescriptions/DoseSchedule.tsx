import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useDerivedValue, withSpring, withTiming } from 'react-native-reanimated';

import type { DoseTiming } from '@/api/types';
import { AppText } from '@/components/ui/AppText';
import { Icon } from '@/components/ui/Icon';
import { PressableScale } from '@/components/ui/PressableScale';
import { haptic } from '@/lib/haptics';
import type { Theme } from '@/theme/buildTheme';
import { useTheme, useThemedStyles } from '@/theme/ThemeProvider';
import { TAP_TARGET } from '@/theme/tokens';

import { useDoseStore } from './doseStore';
import { currentTiming, TIMINGS, type DoseRef } from './schedule';

const TIMING_ICON: Record<DoseTiming, string> = { morning: 'sunny', afternoon: 'partly-sunny', night: 'moon' };

/** Morning / afternoon / night blocks with tappable dose rows. */
export function DoseSchedule({ schedule }: { schedule: Record<DoseTiming, DoseRef[]> }) {
  const styles = useThemedStyles(makeStyles);
  const { t } = useTranslation();
  const now = currentTiming();
  return (
    <View style={styles.wrap}>
      {TIMINGS.map((timing) => (
        <View key={timing} style={[styles.block, timing === now && styles.blockNow]}>
          <View style={styles.blockHeader}>
            <View style={styles.timingIcon}>
              <Icon name={TIMING_ICON[timing]} size={20} color="accent" />
            </View>
            <AppText variant="title" style={styles.flex} accessibilityRole="header">
              {t(`rx.${timing}`)}
            </AppText>
            <AppText variant="label" color="textSecondary">
              {t(`rx.${timing}Time`)}
            </AppText>
          </View>
          {schedule[timing].length === 0 ? (
            <AppText color="textSecondary" style={styles.none}>
              {t('rx.noDoses')}
            </AppText>
          ) : (
            schedule[timing].map((dose) => <DoseRow key={dose.key} dose={dose} />)
          )}
        </View>
      ))}
    </View>
  );
}

function DoseRow({ dose }: { dose: DoseRef }) {
  const theme = useTheme();
  const styles = useThemedStyles(makeStyles);
  const { t } = useTranslation();
  const taken = useDoseStore((s) => !!s.taken[dose.key]);
  const toggle = useDoseStore((s) => s.toggle);

  const progress = useDerivedValue(() => withTiming(taken ? 1 : 0, { duration: 220 }), [taken]);
  const checkScale = useDerivedValue(() => withSpring(taken ? 1 : 0.4, { damping: 10, stiffness: 260 }), [taken]);
  const boxStyle = useAnimatedStyle(() => ({
    backgroundColor: progress.value > 0.5 ? theme.colors.success : theme.colors.surface,
    borderColor: progress.value > 0.5 ? theme.colors.success : theme.colors.border,
  }));
  const tickStyle = useAnimatedStyle(() => ({ opacity: progress.value, transform: [{ scale: checkScale.value }] }));

  const label = `${dose.medicine.name}, ${dose.medicine.dose}. ${taken ? t('rx.taken') : t('rx.markTaken')}`;
  return (
    <PressableScale
      onPress={() => {
        if (!taken) haptic.success();
        else haptic.light();
        toggle(dose.key);
      }}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: taken }}
      accessibilityLabel={label}
      style={[styles.row, taken && styles.rowTaken]}
    >
      <View style={styles.flex}>
        <AppText variant="bodyStrong" style={taken && styles.takenText}>
          {dose.medicine.name}
        </AppText>
        <AppText variant="label" color="textSecondary">
          {dose.medicine.dose}
          {dose.medicine.note ? ` · ${dose.medicine.note}` : ''}
        </AppText>
      </View>
      <Animated.View style={[styles.check, boxStyle]}>
        <Animated.View style={tickStyle}>
          <Icon name="checkmark" size={22} rawColor={theme.colors.onImage} />
        </Animated.View>
      </Animated.View>
    </PressableScale>
  );
}

const makeStyles = (t: Theme) =>
  StyleSheet.create({
    wrap: { gap: t.spacing.md },
    block: {
      padding: t.spacing.lg,
      borderRadius: t.radius.lg,
      backgroundColor: t.colors.surface,
      borderWidth: 1,
      borderColor: t.colors.border,
      gap: t.spacing.sm,
    },
    blockNow: { borderColor: t.colors.primary, borderWidth: 2 },
    blockHeader: { flexDirection: 'row', alignItems: 'center', gap: t.spacing.sm, marginBottom: t.spacing.xs },
    timingIcon: {
      width: 36,
      height: 36,
      borderRadius: t.radius.pill,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: t.colors.accentSoft,
    },
    flex: { flex: 1 },
    none: { paddingVertical: t.spacing.xs },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: t.spacing.md,
      minHeight: TAP_TARGET + 12,
      paddingVertical: t.spacing.sm,
      paddingHorizontal: t.spacing.md,
      borderRadius: t.radius.md,
      backgroundColor: t.colors.muted,
    },
    rowTaken: { backgroundColor: t.colors.successSoft },
    takenText: { textDecorationLine: 'line-through', opacity: 0.7 },
    check: {
      width: 36,
      height: 36,
      borderRadius: t.radius.pill,
      borderWidth: 2,
      alignItems: 'center',
      justifyContent: 'center',
    },
  });
