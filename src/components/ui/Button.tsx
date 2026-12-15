import { ActivityIndicator, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import type { Theme } from '@/theme/buildTheme';
import { useTheme, useThemedStyles } from '@/theme/ThemeProvider';
import { TAP_TARGET } from '@/theme/tokens';

import { AppText } from './AppText';
import { Icon } from './Icon';
import { PressableScale } from './PressableScale';

type Variant = 'primary' | 'secondary' | 'ghost';

interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: Variant;
  icon?: string;
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityHint?: string;
}

export function Button({ label, onPress, variant = 'primary', icon, loading, disabled, style, accessibilityHint }: ButtonProps) {
  const theme = useTheme();
  const styles = useThemedStyles(makeStyles);
  const fg = variant === 'primary' ? 'onPrimary' : 'primary';
  return (
    <PressableScale
      onPress={onPress}
      disabled={disabled || loading}
      hapticOnPress
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: !!(disabled || loading), busy: !!loading }}
      style={[styles.base, styles[variant], (disabled || loading) && styles.disabled, style]}
    >
      {loading ? (
        <ActivityIndicator color={theme.colors[fg]} />
      ) : (
        <View style={styles.row}>
          {icon ? <Icon name={icon} size={20} color={fg} /> : null}
          <AppText variant="bodyStrong" color={fg} numberOfLines={1}>
            {label}
          </AppText>
        </View>
      )}
    </PressableScale>
  );
}

const makeStyles = (t: Theme) =>
  StyleSheet.create({
    base: {
      minHeight: TAP_TARGET + 4,
      borderRadius: t.radius.lg,
      paddingHorizontal: t.spacing.xl,
      alignItems: 'center',
      justifyContent: 'center',
    },
    row: { flexDirection: 'row', alignItems: 'center', gap: t.spacing.sm },
    primary: { backgroundColor: t.colors.primary },
    secondary: { backgroundColor: t.colors.primarySoft },
    ghost: { backgroundColor: 'transparent' },
    disabled: { opacity: 0.5 },
  });
