import { useQueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet, Switch, View } from 'react-native';

import { useNetworkLab, type ActiveConfig, type BookingFailure, type Endpoint, type LatencyPreset } from '@/api/mock/networkLab';
import { AppText } from '@/components/ui/AppText';
import { Avatar } from '@/components/ui/Avatar';
import { Icon } from '@/components/ui/Icon';
import { PressableScale } from '@/components/ui/PressableScale';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { useLayoutConfig } from '@/config/ConfigProvider';
import { LANGUAGES } from '@/i18n';
import { haptic } from '@/lib/haptics';
import { useSettings, type Appearance } from '@/state/settingsStore';
import type { Theme } from '@/theme/buildTheme';
import { useTheme, useThemedStyles } from '@/theme/ThemeProvider';
import { TAP_TARGET } from '@/theme/tokens';

const ENDPOINTS: Endpoint[] = ['config', 'doctors', 'slots', 'prescriptions'];
const FAMILY = [
  { name: 'Lakshmi Devi', relation: 'You' },
  { name: 'Srinivasa Rao', relation: 'Father, 68' },
  { name: 'Ananya', relation: 'Daughter, 9' },
];

export function ProfileScreen() {
  const styles = useThemedStyles(makeStyles);
  const { t } = useTranslation();
  const qc = useQueryClient();
  const { config, source } = useLayoutConfig();
  const settings = useSettings();
  const lab = useNetworkLab();

  /** Switching config = what an admin does on the server. The app just refetches. */
  const switchConfig = (c: ActiveConfig) => {
    lab.setActiveConfig(c);
    void qc.invalidateQueries({ queryKey: ['config'] });
  };

  return (
    <View style={styles.root}>
      <ScreenHeader title={t('profile.title')} />
      <ScrollView contentContainerStyle={styles.scroll}>
        <Card title={t('profile.family')} icon="people-outline">
          <View style={styles.family}>
            {FAMILY.map((m) => (
              <View key={m.name} style={styles.member}>
                <Avatar name={m.name} size={52} />
                <AppText variant="label" numberOfLines={1}>
                  {m.name.split(' ')[0]}
                </AppText>
                <AppText variant="caption" color="textSecondary" numberOfLines={1}>
                  {m.relation}
                </AppText>
              </View>
            ))}
          </View>
        </Card>

        <Card title={t('profile.language')} icon="language-outline">
          <Segmented
            value={settings.language ?? 'en'}
            options={LANGUAGES.map((l) => ({ value: l.code, label: l.native }))}
            onChange={settings.setLanguage}
          />
        </Card>

        <Card title={t('profile.appearance')} icon="contrast-outline">
          <Segmented<Appearance>
            value={settings.appearance}
            options={[
              { value: 'system', label: t('profile.system') },
              { value: 'light', label: t('profile.light') },
              { value: 'dark', label: t('profile.dark') },
            ]}
            onChange={settings.setAppearance}
          />
        </Card>

        <Card title={t('profile.homeConfig')} icon="color-palette-outline" note={config ? t('profile.configVersion', { version: config.version, source: source ?? '' }) : undefined}>
          <Segmented<ActiveConfig>
            value={lab.activeConfig}
            options={[
              { value: 'normal', label: t('profile.normalDay') },
              { value: 'festival', label: t('profile.festival') },
            ]}
            onChange={switchConfig}
          />
          <Row icon="create-outline" label={t('profile.admin')} onPress={() => router.push('/admin')} />
        </Card>

        <Card title={t('profile.networkLab')} icon="flask-outline">
          <AppText variant="label" color="textSecondary">
            {t('profile.latency')}
          </AppText>
          <Segmented<LatencyPreset>
            value={lab.latency}
            options={[
              { value: 'fast', label: t('profile.fast') },
              { value: 'normal', label: t('profile.normal') },
              { value: 'slow3g', label: t('profile.slow') },
            ]}
            onChange={lab.setLatency}
          />
          <AppText variant="label" color="textSecondary" style={styles.gapTop}>
            {t('profile.failEndpoints')}
          </AppText>
          {ENDPOINTS.map((e) => (
            <ToggleRow key={e} label={`GET /${e}`} value={!!lab.failing[e]} onChange={() => lab.toggleFailing(e)} />
          ))}
          <ToggleRow label={t('profile.emptyLists')} value={lab.emptyLists} onChange={lab.setEmptyLists} />
          <AppText variant="label" color="textSecondary" style={styles.gapTop}>
            {t('profile.bookingResult')}
          </AppText>
          <Segmented<BookingFailure>
            value={lab.bookingFailure}
            options={[
              { value: 'none', label: t('profile.bookingOk') },
              { value: 'error500', label: t('profile.booking500') },
              { value: 'conflict409', label: t('profile.booking409') },
            ]}
            onChange={lab.setBookingFailure}
          />
          <Row
            icon="refresh"
            label={t('profile.resetLab')}
            onPress={() => {
              lab.reset();
              void qc.invalidateQueries();
            }}
          />
        </Card>
      </ScrollView>
    </View>
  );
}

function Card({ title, icon, note, children }: { title: string; icon: string; note?: string; children: React.ReactNode }) {
  const styles = useThemedStyles(makeStyles);
  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Icon name={icon} size={20} color="primary" />
        <AppText variant="title" style={styles.flex} accessibilityRole="header">
          {title}
        </AppText>
      </View>
      {note ? (
        <AppText variant="caption" color="textSecondary">
          {note}
        </AppText>
      ) : null}
      {children}
    </View>
  );
}

export function Segmented<T extends string>({ value, options, onChange }: { value: T; options: { value: T; label: string }[]; onChange: (v: T) => void }) {
  const styles = useThemedStyles(makeStyles);
  return (
    <View style={styles.segment} accessibilityRole="radiogroup">
      {options.map((o) => {
        const active = o.value === value;
        return (
          <PressableScale
            key={o.value}
            onPress={() => {
              haptic.tap();
              onChange(o.value);
            }}
            accessibilityRole="radio"
            accessibilityState={{ checked: active }}
            accessibilityLabel={o.label}
            style={[styles.segmentItem, active && styles.segmentActive]}
          >
            <AppText variant="label" color={active ? 'onPrimary' : 'textPrimary'} align="center" numberOfLines={2} maxFontSizeMultiplier={1.4}>
              {o.label}
            </AppText>
          </PressableScale>
        );
      })}
    </View>
  );
}

function ToggleRow({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) {
  const theme = useTheme();
  const styles = useThemedStyles(makeStyles);
  return (
    <View style={styles.row}>
      <AppText style={styles.flex}>{label}</AppText>
      <Switch
        value={value}
        onValueChange={onChange}
        accessibilityLabel={label}
        trackColor={{ true: theme.colors.danger, false: theme.colors.border }}
        thumbColor={theme.colors.surface}
      />
    </View>
  );
}

function Row({ icon, label, onPress }: { icon: string; label: string; onPress: () => void }) {
  const styles = useThemedStyles(makeStyles);
  return (
    <PressableScale onPress={onPress} hapticOnPress accessibilityLabel={label} style={styles.row}>
      <Icon name={icon} size={20} color="primary" />
      <AppText variant="bodyStrong" color="primary" style={styles.flex}>
        {label}
      </AppText>
      <Icon name="chevron-forward" size={18} color="primary" />
    </PressableScale>
  );
}

const makeStyles = (t: Theme) =>
  StyleSheet.create({
    root: { flex: 1, backgroundColor: t.colors.background },
    scroll: { padding: t.spacing.lg, gap: t.spacing.lg, paddingBottom: t.spacing.huge },
    card: {
      padding: t.spacing.lg,
      gap: t.spacing.md,
      borderRadius: t.radius.lg,
      backgroundColor: t.colors.surface,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: t.colors.border,
    },
    cardHeader: { flexDirection: 'row', alignItems: 'center', gap: t.spacing.sm },
    flex: { flex: 1 },
    gapTop: { marginTop: t.spacing.sm },
    family: { flexDirection: 'row', justifyContent: 'space-around' },
    member: { alignItems: 'center', gap: t.spacing.xxs, width: '30%' },
    segment: { flexDirection: 'row', backgroundColor: t.colors.muted, borderRadius: t.radius.md, padding: t.spacing.xs, gap: t.spacing.xs },
    segmentItem: { flex: 1, minHeight: TAP_TARGET - 4, borderRadius: t.radius.sm, alignItems: 'center', justifyContent: 'center', paddingHorizontal: t.spacing.xs },
    segmentActive: { backgroundColor: t.colors.primary },
    row: { flexDirection: 'row', alignItems: 'center', gap: t.spacing.sm, minHeight: TAP_TARGET },
  });
