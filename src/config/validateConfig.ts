import type {
  BackgroundKind,
  ConfigTheme,
  LayoutConfig,
  ScreenKey,
  SectionConfig,
  TabConfig,
  ThemePalette,
} from '@/api/types';
import { isHexColor } from '@/theme/color';
import { FALLBACK_THEME } from '@/theme/defaults';

/**
 * Runtime validation for GET /config.
 *
 * Philosophy: a festival config is edited by a human under time pressure.
 * One bad field must not blank the home screen, so we repair what we can
 * (per-key colour fallback, dropping malformed tabs/sections) and only
 * reject the whole document when it is not a config at all.
 * Unknown section types are KEPT — the renderer skips them — so an older
 * app build tolerates sections added for newer builds.
 */

export type ValidationResult =
  | { ok: true; config: LayoutConfig; warnings: string[] }
  | { ok: false; error: string };

const SCREENS: readonly ScreenKey[] = ['home', 'bookings', 'prescriptions', 'profile'];
const BG_KINDS: readonly BackgroundKind[] = ['color', 'gradient', 'image'];
const PALETTE_KEYS: (keyof ThemePalette)[] = [
  'primary',
  'secondary',
  'background',
  'surface',
  'textPrimary',
  'textSecondary',
  'accent',
];

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

const str = (v: unknown): v is string => typeof v === 'string';

function validateTheme(raw: unknown, warnings: string[]): ConfigTheme {
  const theme: ConfigTheme = { ...FALLBACK_THEME, festival: { ...FALLBACK_THEME.festival } };
  if (!isRecord(raw)) {
    warnings.push('theme missing — using fallback theme');
    return theme;
  }
  for (const key of PALETTE_KEYS) {
    const v = raw[key];
    if (isHexColor(v)) theme[key] = v;
    else warnings.push(`theme.${key} invalid (${String(v)}) — using fallback`);
  }
  if (isRecord(raw.festival)) {
    const f = raw.festival;
    theme.festival = {
      name: str(f.name) ? f.name : '',
      greeting: str(f.greeting) ? f.greeting : '',
      bannerImageUrl: str(f.bannerImageUrl) ? f.bannerImageUrl : '',
    };
  }
  if (isRecord(raw.dark)) {
    const dark: Partial<ThemePalette> = {};
    for (const key of PALETTE_KEYS) {
      const v = raw.dark[key];
      if (isHexColor(v)) dark[key] = v;
    }
    theme.dark = dark;
  }
  return theme;
}

function validateTabs(raw: unknown, warnings: string[]): TabConfig[] {
  if (!Array.isArray(raw)) {
    warnings.push('tabs missing — using default tabs');
    return DEFAULT_TABS;
  }
  const seen = new Set<ScreenKey>();
  const tabs: TabConfig[] = [];
  raw.forEach((t, i) => {
    if (
      isRecord(t) &&
      str(t.id) &&
      str(t.label) &&
      str(t.icon) &&
      SCREENS.includes(t.screen as ScreenKey) &&
      !seen.has(t.screen as ScreenKey)
    ) {
      seen.add(t.screen as ScreenKey);
      tabs.push({ id: t.id, label: t.label, icon: t.icon, screen: t.screen as ScreenKey });
    } else {
      warnings.push(`tabs[${i}] dropped (invalid or duplicate screen)`);
    }
  });
  // Home must always be reachable.
  if (!seen.has('home')) {
    warnings.push('no home tab — prepending default');
    tabs.unshift(DEFAULT_TABS[0]);
  }
  return tabs;
}

function validateSection(raw: unknown, index: number, warnings: string[]): SectionConfig | null {
  if (!isRecord(raw) || !str(raw.id) || !str(raw.type)) {
    warnings.push(`sections[${index}] dropped (missing id/type)`);
    return null;
  }
  const bg = raw.background;
  const validBg = isRecord(bg) && BG_KINDS.includes(bg.kind as BackgroundKind) && str(bg.value);
  const background = validBg
    ? { kind: bg.kind as BackgroundKind, value: bg.value as string }
    : { kind: 'color' as const, value: '@background' };
  if (!validBg) warnings.push(`sections[${index}].background invalid — using theme background`);
  const section: SectionConfig = {
    id: raw.id,
    type: raw.type,
    background,
    title: str(raw.title) ? raw.title : '',
    items: Array.isArray(raw.items) ? raw.items : [],
  };
  if (isRecord(raw.titleI18n)) {
    const t: Record<string, string> = {};
    for (const [k, v] of Object.entries(raw.titleI18n)) if (str(v)) t[k] = v;
    section.titleI18n = t;
  }
  if (typeof raw.columns === 'number') section.columns = raw.columns;
  return section;
}

export function validateLayoutConfig(raw: unknown): ValidationResult {
  if (!isRecord(raw)) return { ok: false, error: 'config is not an object' };
  if (typeof raw.version !== 'number' || !Number.isFinite(raw.version)) {
    return { ok: false, error: 'config.version must be a number' };
  }
  if (!Array.isArray(raw.sections)) return { ok: false, error: 'config.sections must be an array' };

  const warnings: string[] = [];
  const ids = new Set<string>();
  const sections: SectionConfig[] = [];
  raw.sections.forEach((s, i) => {
    const section = validateSection(s, i, warnings);
    if (!section) return;
    if (ids.has(section.id)) {
      warnings.push(`sections[${i}] dropped (duplicate id ${section.id})`);
      return;
    }
    ids.add(section.id);
    sections.push(section);
  });

  return {
    ok: true,
    warnings,
    config: {
      version: raw.version,
      theme: validateTheme(raw.theme, warnings),
      tabs: validateTabs(raw.tabs, warnings),
      sections,
    },
  };
}

export const DEFAULT_TABS: TabConfig[] = [
  { id: 'home', label: 'Home', icon: 'home', screen: 'home' },
  { id: 'bookings', label: 'Bookings', icon: 'calendar', screen: 'bookings' },
  { id: 'rx', label: 'Medicines', icon: 'medkit', screen: 'prescriptions' },
  { id: 'me', label: 'Profile', icon: 'person', screen: 'profile' },
];
