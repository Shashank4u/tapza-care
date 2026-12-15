import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { useColorScheme } from 'react-native';

import type { ConfigTheme } from '@/api/types';
import { useSettings } from '@/state/settingsStore';

import { buildTheme, type Theme } from './buildTheme';

const ThemeContext = createContext<Theme | null>(null);

export function AppThemeProvider({ config, children }: { config: ConfigTheme | undefined; children: ReactNode }) {
  const system = useColorScheme();
  const appearance = useSettings((s) => s.appearance);
  const scheme = appearance === 'system' ? (system === 'dark' ? 'dark' : 'light') : appearance;
  const theme = useMemo(() => buildTheme(config, scheme), [config, scheme]);
  return <ThemeContext.Provider value={theme}>{children}</ThemeContext.Provider>;
}

export function useTheme(): Theme {
  const t = useContext(ThemeContext);
  if (!t) throw new Error('useTheme must be used inside AppThemeProvider');
  return t;
}

/** Memoised StyleSheet factory bound to the current theme. */
export function useThemedStyles<T>(factory: (theme: Theme) => T): T {
  const theme = useTheme();
  // factory is module-level in every call site, so theme is the only dependency.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return useMemo(() => factory(theme), [theme]);
}
