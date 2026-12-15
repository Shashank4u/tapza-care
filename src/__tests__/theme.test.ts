import { FESTIVAL_CONFIG, NORMAL_CONFIG } from '@/api/mock/data/configs';
import { validateLayoutConfig } from '@/config/validateConfig';
import { buildTheme } from '@/theme/buildTheme';
import { contrastRatio } from '@/theme/color';

describe('buildTheme', () => {
  it.each([NORMAL_CONFIG, FESTIVAL_CONFIG])('keeps body text readable in light and dark', (raw) => {
    const r = validateLayoutConfig(raw);
    if (!r.ok) throw new Error(r.error);
    for (const scheme of ['light', 'dark'] as const) {
      const { colors } = buildTheme(r.config.theme, scheme);
      expect(contrastRatio(colors.textPrimary, colors.background)).toBeGreaterThanOrEqual(7);
      expect(contrastRatio(colors.textSecondary, colors.surface)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(colors.onPrimary, colors.primary)).toBeGreaterThanOrEqual(3);
    }
  });

  it('nudges an unreadable admin-chosen text colour', () => {
    const r = validateLayoutConfig({ ...NORMAL_CONFIG, theme: { ...NORMAL_CONFIG.theme, textPrimary: '#EEEEEE' } });
    if (!r.ok) throw new Error(r.error);
    const { colors } = buildTheme(r.config.theme, 'light');
    expect(contrastRatio(colors.textPrimary, colors.background)).toBeGreaterThanOrEqual(7);
  });
});
