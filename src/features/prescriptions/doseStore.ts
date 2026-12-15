import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { persistStorage } from '@/lib/storage';

/**
 * Which doses were taken, keyed by doseKey (includes the date, so each day
 * starts fresh). Kept local: marking a dose must work fully offline.
 */
interface DoseState {
  taken: Record<string, boolean>;
  toggle: (key: string) => void;
}

const KEEP_DAYS = 30;

export const useDoseStore = create<DoseState>()(
  persist(
    (set) => ({
      taken: {},
      toggle: (key) =>
        set((s) => {
          const next = { ...s.taken };
          if (next[key]) delete next[key];
          else next[key] = true;
          return { taken: next };
        }),
    }),
    {
      name: 'tapza.doses',
      storage: persistStorage,
      // Drop entries older than a month so storage doesn't grow forever.
      onRehydrateStorage: () => (state) => {
        if (!state) return;
        const cutoff = Date.now() - KEEP_DAYS * 86_400_000;
        const fresh = Object.fromEntries(
          Object.entries(state.taken).filter(([k]) => new Date(`${k.split(':')[3]}T00:00:00`).getTime() >= cutoff),
        );
        useDoseStore.setState({ taken: fresh });
      },
    },
  ),
);
