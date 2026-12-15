import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { persistStorage } from '@/lib/storage';

export type Appearance = 'system' | 'light' | 'dark';
export type Language = 'en' | 'hi' | 'te';

interface SettingsState {
  appearance: Appearance;
  language: Language | null; // null = follow device
  remindersEnabled: boolean;
  setAppearance: (a: Appearance) => void;
  setLanguage: (l: Language) => void;
  setRemindersEnabled: (v: boolean) => void;
}

export const useSettings = create<SettingsState>()(
  persist(
    (set) => ({
      appearance: 'system',
      language: null,
      remindersEnabled: false,
      setAppearance: (appearance) => set({ appearance }),
      setLanguage: (language) => set({ language }),
      setRemindersEnabled: (remindersEnabled) => set({ remindersEnabled }),
    }),
    { name: 'tapza.settings', storage: persistStorage },
  ),
);
