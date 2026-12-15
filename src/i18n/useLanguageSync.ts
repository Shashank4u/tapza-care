import { useEffect } from 'react';

import { useSettings } from '@/state/settingsStore';

import i18n, { deviceLanguage } from './index';

/** Keeps i18next in step with the persisted language choice. */
export function useLanguageSync(): void {
  const language = useSettings((s) => s.language);
  useEffect(() => {
    const target = language ?? deviceLanguage();
    if (i18n.language !== target) void i18n.changeLanguage(target);
  }, [language]);
}
