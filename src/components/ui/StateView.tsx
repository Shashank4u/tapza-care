import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import type { Theme } from '@/theme/buildTheme';
import { useThemedStyles } from '@/theme/ThemeProvider';

import { AppText } from './AppText';
import { Button } from './Button';
import { Icon } from './Icon';

interface StateViewProps {
  kind: 'empty' | 'error';
  icon?: string;
  title: string;
  body?: string;
  actionLabel?: string;
  onAction?: () => void;
  compact?: boolean;
}

/** Designed empty/error state: soft icon medallion, one line of help, one action. */
export function StateView({ kind, icon, title, body, actionLabel, onAction, compact }: StateViewProps) {
  const styles = useThemedStyles(makeStyles);
  const isError = kind === 'error';
  return (
    <Animated.View entering={FadeIn.duration(250)} style={[styles.wrap, compact && styles.compact]} accessibilityLiveRegion="polite">
      <View style={[styles.medallion, isError ? styles.medallionError : styles.medallionEmpty]}>
        <View style={[styles.inner, isError ? styles.innerError : styles.innerEmpty]}>
          <Icon name={icon ?? (isError ? 'cloud-offline' : 'leaf')} size={compact ? 24 : 30} color={isError ? 'danger' : 'primary'} />
        </View>
      </View>
      <AppText variant="title" align="center" accessibilityRole="header">
        {title}
      </AppText>
      {body ? (
        <AppText color="textSecondary" align="center" style={styles.body}>
          {body}
        </AppText>
      ) : null}
      {actionLabel && onAction ? (
        <Button label={actionLabel} onPress={onAction} variant={isError ? 'primary' : 'secondary'} icon={isError ? 'refresh' : undefined} style={styles.action} />
      ) : null}
    </Animated.View>
  );
}

const makeStyles = (t: Theme) =>
  StyleSheet.create({
    wrap: { alignItems: 'center', paddingHorizontal: t.spacing.xxl, paddingVertical: t.spacing.huge, gap: t.spacing.sm },
    compact: { paddingVertical: t.spacing.xxl },
    medallion: { padding: t.spacing.md, borderRadius: t.radius.pill, marginBottom: t.spacing.sm },
    medallionEmpty: { backgroundColor: t.colors.primarySoft },
    medallionError: { backgroundColor: t.colors.dangerSoft },
    inner: { width: 64, height: 64, borderRadius: t.radius.pill, alignItems: 'center', justifyContent: 'center' },
    innerEmpty: { backgroundColor: t.colors.surface },
    innerError: { backgroundColor: t.colors.surface },
    body: { maxWidth: 320 },
    action: { marginTop: t.spacing.md, alignSelf: 'center' },
  });
