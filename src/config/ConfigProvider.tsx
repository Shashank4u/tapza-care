import { useQuery } from '@tanstack/react-query';
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { api } from '@/api/client';
import { NORMAL_CONFIG } from '@/api/mock/data/configs';
import type { LayoutConfig } from '@/api/types';
import { readJSON, writeJSON } from '@/lib/storage';

import { validateLayoutConfig } from './validateConfig';

/**
 * Loads GET /config with a three-level fallback:
 *   1. fresh network config (validated)
 *   2. last good config from disk (cached after every successful fetch)
 *   3. bundled default config shipped with the build
 * The home screen therefore always has *something* to render.
 */

export type ConfigSource = 'network' | 'cache' | 'bundled';

interface ConfigContextValue {
  config: LayoutConfig | null;
  source: ConfigSource | null;
  /** True only on a cold start with nothing to show yet. */
  isInitialLoading: boolean;
  isRefreshing: boolean;
  error: Error | null;
  refetch: () => void;
}

const CACHE_KEY = 'tapza.config.lastGood';
const ConfigContext = createContext<ConfigContextValue | null>(null);

async function fetchConfig(): Promise<LayoutConfig> {
  const raw = await api.getConfig();
  const result = validateLayoutConfig(raw);
  if (!result.ok) throw new Error(`Invalid config: ${result.error}`);
  if (__DEV__ && result.warnings.length) console.warn('[config]', result.warnings);
  await writeJSON(CACHE_KEY, result.config);
  return result.config;
}

function bundledConfig(): LayoutConfig {
  const r = validateLayoutConfig(NORMAL_CONFIG);
  if (!r.ok) throw new Error('Bundled config is invalid — this is a build bug');
  return r.config;
}

export function ConfigProvider({ children }: { children: ReactNode }) {
  const [cached, setCached] = useState<LayoutConfig | null>(null);
  const [cacheRead, setCacheRead] = useState(false);

  useEffect(() => {
    readJSON<unknown>(CACHE_KEY).then((raw) => {
      // Re-validate: the cache may have been written by an older app version.
      const r = raw ? validateLayoutConfig(raw) : null;
      if (r?.ok) setCached(r.config);
      setCacheRead(true);
    });
  }, []);

  const query = useQuery({ queryKey: ['config'], queryFn: fetchConfig, retry: 1, staleTime: 60_000 });

  const value = useMemo<ConfigContextValue>(() => {
    let config: LayoutConfig | null = null;
    let source: ConfigSource | null = null;
    if (query.data) {
      config = query.data;
      source = 'network';
    } else if (cached) {
      config = cached;
      source = 'cache';
    } else if (query.isError && cacheRead) {
      config = bundledConfig();
      source = 'bundled';
    }
    return {
      config,
      source,
      isInitialLoading: config === null,
      isRefreshing: query.isFetching,
      error: query.error,
      refetch: () => void query.refetch(),
    };
  }, [query, cached, cacheRead]);

  return <ConfigContext.Provider value={value}>{children}</ConfigContext.Provider>;
}

export function useLayoutConfig(): ConfigContextValue {
  const v = useContext(ConfigContext);
  if (!v) throw new Error('useLayoutConfig must be used inside ConfigProvider');
  return v;
}
