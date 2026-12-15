import { FESTIVAL_CONFIG, NORMAL_CONFIG } from '@/api/mock/data/configs';
import { validateLayoutConfig } from '@/config/validateConfig';
import { FALLBACK_THEME } from '@/theme/defaults';

describe('validateLayoutConfig', () => {
  it.each([
    ['normal', NORMAL_CONFIG],
    ['festival', FESTIVAL_CONFIG],
  ])('accepts the shipped %s config', (_name, raw) => {
    const r = validateLayoutConfig(raw);
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.config.sections.length).toBe(raw.sections.length);
      expect(r.config.tabs.map((t) => t.screen)).toEqual(['home', 'bookings', 'prescriptions', 'profile']);
    }
  });

  it('rejects documents that are not configs', () => {
    expect(validateLayoutConfig(null).ok).toBe(false);
    expect(validateLayoutConfig('hello').ok).toBe(false);
    expect(validateLayoutConfig({ version: '1', sections: [] }).ok).toBe(false);
    expect(validateLayoutConfig({ version: 1, sections: {} }).ok).toBe(false);
  });

  it('keeps unknown section types so the renderer can skip them', () => {
    const r = validateLayoutConfig({
      version: 1,
      sections: [{ id: 'x', type: 'from_the_future', background: { kind: 'color', value: '#fff' }, title: 'X', items: [] }],
    });
    expect(r.ok && r.config.sections[0].type).toBe('from_the_future');
  });

  it('repairs bad colours per key instead of failing', () => {
    const r = validateLayoutConfig({ ...NORMAL_CONFIG, theme: { ...NORMAL_CONFIG.theme, primary: 'orange', accent: '#123456' } });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.config.theme.primary).toBe(FALLBACK_THEME.primary);
    expect(r.config.theme.accent).toBe('#123456');
    expect(r.warnings.some((w) => w.includes('theme.primary'))).toBe(true);
  });

  it('drops malformed and duplicate sections, defaults bad backgrounds', () => {
    const r = validateLayoutConfig({
      version: 3,
      sections: [
        { id: 'a', type: 'offer_strip', background: { kind: 'video', value: 'x' }, title: '', items: [] },
        { id: 'a', type: 'offer_strip', background: { kind: 'color', value: '#fff' }, title: '', items: [] },
        { type: 'offer_strip' },
        42,
      ],
    });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.config.sections.map((s) => s.id)).toEqual(['a']);
    expect(r.config.sections[0].background).toEqual({ kind: 'color', value: '@background' });
  });

  it('always keeps a home tab and drops duplicate screens', () => {
    const r = validateLayoutConfig({
      version: 1,
      sections: [],
      tabs: [
        { id: 'p', label: 'Rx', icon: 'medkit', screen: 'prescriptions' },
        { id: 'p2', label: 'Rx again', icon: 'medkit', screen: 'prescriptions' },
        { id: 'bad', label: 'Shop', icon: 'cart', screen: 'shop' },
      ],
    });
    expect(r.ok && r.config.tabs.map((t) => t.screen)).toEqual(['home', 'prescriptions']);
  });
});
