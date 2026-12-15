import { Image } from 'expo-image';
import { useState } from 'react';
import { View } from 'react-native';

import { mix } from '@/theme/color';
import { initials } from '@/lib/format';
import { useTheme } from '@/theme/ThemeProvider';

import { AppText } from './AppText';

/**
 * Photo when available, otherwise warm initials. The tint is derived from
 * the name so each doctor keeps a stable colour across screens.
 */
export function Avatar({ name, uri, size = 56 }: { name: string; uri?: string; size?: number }) {
  const theme = useTheme();
  const [failed, setFailed] = useState(false);
  const hash = [...name].reduce((a, c) => a + c.charCodeAt(0), 0);
  const tones = [theme.colors.primary, theme.colors.accent, theme.colors.success, theme.colors.warning];
  const tone = tones[hash % tones.length];
  const bg = mix(theme.colors.surface, tone, theme.scheme === 'dark' ? 0.3 : 0.18);
  const fg = mix(tone, theme.colors.textPrimary, 0.35);

  if (uri && !failed) {
    return (
      <Image
        source={{ uri }}
        onError={() => setFailed(true)}
        style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: bg }}
        contentFit="cover"
        transition={200}
        accessibilityIgnoresInvertColors
      />
    );
  }
  return (
    <View
      style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }}
      accessibilityElementsHidden
      importantForAccessibility="no"
    >
      <AppText variant={size >= 64 ? 'headline' : 'title'} style={{ color: fg }} maxFontSizeMultiplier={1.2}>
        {initials(name)}
      </AppText>
    </View>
  );
}
