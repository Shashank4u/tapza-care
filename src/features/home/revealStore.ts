import { create } from 'zustand';

/**
 * Which home sections have entered the viewport, keyed "<configVersion>:<sectionId>",
 * with the stagger delay each should animate in with. A section re-renders once,
 * when its key first appears; the animation itself runs on the UI thread.
 * Keys include the config version, so switching configs replays the reveal.
 */
interface RevealState {
  delays: Record<string, number>;
  reveal: (keys: string[], staggerMs: number) => void;
}

export const useRevealStore = create<RevealState>()((set) => ({
  delays: {},
  reveal: (keys, staggerMs) =>
    set((s) => {
      const fresh = keys.filter((k) => s.delays[k] === undefined);
      if (fresh.length === 0) return s;
      const delays = { ...s.delays };
      fresh.forEach((k, i) => {
        delays[k] = i * staggerMs;
      });
      return { delays };
    }),
}));

export const revealKey = (version: number, sectionId: string) => `${version}:${sectionId}`;
