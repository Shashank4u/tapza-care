import { createContext, useContext } from 'react';
import type { SharedValue } from 'react-native-reanimated';

/**
 * UI-thread values the home list shares with its sections.
 * - scrollY: drives header collapse and hero parallax
 * - revealed: sectionId → stagger delay (ms); presence means "has been seen"
 * Using shared values keeps scroll-driven effects off the JS thread and
 * avoids re-rendering the list when visibility changes.
 */
export interface HomeScrollValues {
  scrollY: SharedValue<number>;
  revealed: SharedValue<Record<string, number>>;
}

export const HomeScrollContext = createContext<HomeScrollValues | null>(null);

export function useHomeScroll(): HomeScrollValues | null {
  return useContext(HomeScrollContext);
}
