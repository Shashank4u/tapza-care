import { useQueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet, View } from 'react-native';
import Animated, { LinearTransition } from 'react-native-reanimated';

import { ADMIN_PRIMARY_SWATCHES as PRIMARY_SWATCHES } from '@/api/mock/data/configs';
import { useNetworkLab } from '@/api/mock/networkLab';
import type { LayoutConfig, SectionConfig } from '@/api/types';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { PressableScale } from '@/components/ui/PressableScale';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { useLayoutConfig } from '@/config/ConfigProvider';
import { isKnownSectionType } from '@/features/home/sections/registry';
import type { Theme } from '@/theme/buildTheme';
import { useThemedStyles } from '@/theme/ThemeProvider';
import { TAP_TARGET } from '@/theme/tokens';


interface Draft {
  sections: (SectionConfig & { hidden?: boolean })[];
  primary: string;
}

/**
 * Tiny CMS: reorder/hide sections and change the primary colour, then
 * "publish" to the mock server. The app re-fetches /config and re-renders —
 * proving festival changes need no release.
 */
export function AdminScreen() {
  const styles = useThemedStyles(makeStyles);
  const { t } = useTranslation();
  const qc = useQueryClient();
  const { config } = useLayoutConfig();
  const setOverride = useNetworkLab((s) => s.setAdminOverride);
  const [draft, setDraft] = useState<Draft | null>(() => (config ? { sections: config.sections.map((s) => ({ ...s })), primary: config.theme.primary } : null));

  if (!config || !draft) return null;

  const move = (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= draft.sections.length) return;
    const next = [...draft.sections];
    [next[i], next[j]] = [next[j], next[i]];
    setDraft({ ...draft, sections: next });
  };
  const toggle = (i: number) => {
    const next = draft.sections.map((s, k) => (k === i ? { ...s, hidden: !s.hidden } : s));
    setDraft({ ...draft, sections: next });
  };

  const publish = () => {
    const published: LayoutConfig = {
      ...config,
      version: config.version + 1,
      theme: { ...config.theme, primary: draft.primary },
      sections: draft.sections.filter((s) => !s.hidden).map(({ hidden: _hidden, ...s }) => s),
    };
    setOverride(published);
    void qc.invalidateQueries({ queryKey: ['config'] });
    router.back();
  };

  return (
    <View style={styles.root}>
      <ScreenHeader title={t('admin.title')} subtitle={t('admin.hint')} back />
      <ScrollView contentContainerStyle={styles.scroll}>
        <AppText variant="label" color="textSecondary">
          {t('admin.primary')}
        </AppText>
        <View style={styles.swatches}>
          {PRIMARY_SWATCHES.map((c) => (
            <PressableScale
              key={c}
              hapticOnPress
              onPress={() => setDraft({ ...draft, primary: c })}
              accessibilityRole="radio"
              accessibilityState={{ checked: draft.primary === c }}
              accessibilityLabel={c}
              style={[styles.swatch, { backgroundColor: c }, draft.primary === c && styles.swatchActive]}
            >
              {draft.primary === c ? <Icon name="checkmark" size={20} color="onPrimary" /> : null}
            </PressableScale>
          ))}
        </View>

        <AppText variant="label" color="textSecondary">
          {t('admin.sections')}
        </AppText>
        {draft.sections.map((s, i) => (
          <Animated.View key={s.id} layout={LinearTransition.springify().damping(18)} style={[styles.sectionRow, s.hidden && styles.hidden]}>
            <View style={styles.flex}>
              <AppText variant="bodyStrong" numberOfLines={1}>
                {s.title || s.id}
              </AppText>
              <AppText variant="caption" color={isKnownSectionType(s.type) ? 'textSecondary' : 'danger'}>
                {s.type}
                {isKnownSectionType(s.type) ? '' : ' · unknown, skipped'}
                {s.hidden ? ` · ${t('admin.hidden')}` : ''}
              </AppText>
            </View>
            <IconBtn icon="arrow-up" label={t('admin.moveUp', { name: s.id })} onPress={() => move(i, -1)} disabled={i === 0} />
            <IconBtn icon="arrow-down" label={t('admin.moveDown', { name: s.id })} onPress={() => move(i, 1)} disabled={i === draft.sections.length - 1} />
            <IconBtn icon={s.hidden ? 'eye-off-outline' : 'eye-outline'} label={t('admin.toggle', { name: s.id })} onPress={() => toggle(i)} />
          </Animated.View>
        ))}
      </ScrollView>
      <View style={styles.footer}>
        <Button label={t('admin.publish', { version: config.version + 1 })} icon="cloud-upload-outline" onPress={publish} />
        <Button
          label={t('admin.reset')}
          variant="ghost"
          onPress={() => {
            setOverride(null);
            void qc.invalidateQueries({ queryKey: ['config'] });
            router.back();
          }}
        />
      </View>
    </View>
  );
}

function IconBtn({ icon, label, onPress, disabled }: { icon: string; label: string; onPress: () => void; disabled?: boolean }) {
  const styles = useThemedStyles(makeStyles);
  return (
    <PressableScale onPress={onPress} disabled={disabled} hapticOnPress accessibilityLabel={label} style={[styles.iconBtn, disabled && styles.hidden]}>
      <Icon name={icon} size={20} color="primary" />
    </PressableScale>
  );
}

const makeStyles = (t: Theme) =>
  StyleSheet.create({
    root: { flex: 1, backgroundColor: t.colors.background },
    scroll: { padding: t.spacing.lg, gap: t.spacing.md, paddingBottom: t.spacing.huge },
    swatches: { flexDirection: 'row', gap: t.spacing.md, flexWrap: 'wrap', marginBottom: t.spacing.md },
    swatch: { width: TAP_TARGET, height: TAP_TARGET, borderRadius: t.radius.pill, alignItems: 'center', justifyContent: 'center' },
    swatchActive: { borderWidth: 3, borderColor: t.colors.surface },
    sectionRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: t.spacing.xs,
      paddingLeft: t.spacing.lg,
      paddingRight: t.spacing.xs,
      paddingVertical: t.spacing.xs,
      borderRadius: t.radius.md,
      backgroundColor: t.colors.surface,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: t.colors.border,
    },
    hidden: { opacity: 0.45 },
    flex: { flex: 1 },
    iconBtn: { width: TAP_TARGET, height: TAP_TARGET, alignItems: 'center', justifyContent: 'center' },
    footer: { padding: t.spacing.lg, gap: t.spacing.xs, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: t.colors.divider, backgroundColor: t.colors.surface },
  });
