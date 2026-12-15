import { Text, type TextProps } from 'react-native';

import type { ThemeColors } from '@/theme/buildTheme';
import { useTheme } from '@/theme/ThemeProvider';
import type { TypeVariant } from '@/theme/tokens';

export interface AppTextProps extends TextProps {
  variant?: TypeVariant;
  color?: keyof ThemeColors;
  align?: 'left' | 'center' | 'right';
}

/**
 * The only Text in the app. Font scaling stays on (accessibility);
 * we cap at 1.6× so a 200% system font doesn't push buttons off-screen.
 */
export function AppText({ variant = 'body', color = 'textPrimary', align, style, ...rest }: AppTextProps) {
  const theme = useTheme();
  return (
    <Text
      maxFontSizeMultiplier={1.6}
      {...rest}
      style={[theme.typography[variant], { color: theme.colors[color], textAlign: align }, style]}
    />
  );
}
