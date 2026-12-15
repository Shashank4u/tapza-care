import { router, type Href } from 'expo-router';
import { ScrollView, StyleSheet } from 'react-native';

import type { SectionConfig } from '@/api/types';
import { AppText } from '@/components/ui/AppText';
import { Icon } from '@/components/ui/Icon';
import { PressableScale } from '@/components/ui/PressableScale';
import type { Theme } from '@/theme/buildTheme';
import { useThemedStyles } from '@/theme/ThemeProvider';
import { TAP_TARGET } from '@/theme/tokens';

import type { ChipItem } from './parseItems';
import { SectionShell } from './SectionShell';

export function CategoryChips({ section, items }: { section: SectionConfig; items: ChipItem[] }) {
  const styles = useThemedStyles(makeStyles);
  return (
    <SectionShell section={section} flush>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
        {items.map((chip) => (
          <PressableScale
            key={chip.id}
            hapticOnPress
            onPress={() => chip.route && router.push(chip.route as Href)}
            accessibilityLabel={chip.label}
            style={styles.chip}
          >
            <Icon name={chip.icon} size={18} color="primary" />
            <AppText variant="label" numberOfLines={1}>
              {chip.label}
            </AppText>
          </PressableScale>
        ))}
      </ScrollView>
    </SectionShell>
  );
}

const makeStyles = (t: Theme) =>
  StyleSheet.create({
    row: { paddingHorizontal: t.spacing.lg, gap: t.spacing.sm },
    chip: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: t.spacing.sm,
      minHeight: TAP_TARGET,
      paddingHorizontal: t.spacing.lg,
      borderRadius: t.radius.pill,
      backgroundColor: t.colors.surface,
      borderWidth: 1,
      borderColor: t.colors.border,
    },
  });
