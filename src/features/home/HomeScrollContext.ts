import { createContext, useContext } from 'react';
import type { SharedValue } from 'react-native-reanimated';

/**
 * Values the home list shares with its sections.
 * - scrollY (UI thread): drives header collapse and hero parallax
 * - version: current config version, used to key section reveals
 */
export interface HomeScrollValues {
  scrollY: SharedValue<number>;
  version: number;
}

export const HomeScrollContext = createContext<HomeScrollValues | null>(null);

export function useHomeScroll(): HomeScrollValues | null {
  return useContext(HomeScrollContext);
}
