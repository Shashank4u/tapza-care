import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { persistStorage } from '@/lib/storage';

/**
 * "Network lab": the switchboard for the mock backend.
 * Lives in the Profile tab so a reviewer can force every state on device.
 */

export type LatencyPreset = 'fast' | 'normal' | 'slow3g';
export type Endpoint = 'config' | 'doctors' | 'slots' | 'bookings' | 'prescriptions';
export type BookingFailure = 'none' | 'error500' | 'conflict409';
export type ActiveConfig = 'normal' | 'festival';

export const LATENCY_MS: Record<LatencyPreset, number> = {
  fast: 120,
  normal: 700,
  slow3g: 2800,
};

interface NetworkLabState {
  latency: LatencyPreset;
  /** Endpoints that should return HTTP 500. */
  failing: Partial<Record<Endpoint, boolean>>;
  /** When on, list endpoints return []. */
  emptyLists: boolean;
  bookingFailure: BookingFailure;
  activeConfig: ActiveConfig;
  /** Admin-edited config (JSON-serialisable) that overrides the bundled ones. */
  adminOverride: unknown | null;
  setLatency: (l: LatencyPreset) => void;
  toggleFailing: (e: Endpoint) => void;
  setEmptyLists: (v: boolean) => void;
  setBookingFailure: (f: BookingFailure) => void;
  setActiveConfig: (c: ActiveConfig) => void;
  setAdminOverride: (c: unknown | null) => void;
  reset: () => void;
}

const initial = {
  latency: 'normal' as LatencyPreset,
  failing: {},
  emptyLists: false,
  bookingFailure: 'none' as BookingFailure,
  activeConfig: 'normal' as ActiveConfig,
  adminOverride: null,
};

export const useNetworkLab = create<NetworkLabState>()(
  persist(
    (set) => ({
      ...initial,
      setLatency: (latency) => set({ latency }),
      toggleFailing: (e) => set((s) => ({ failing: { ...s.failing, [e]: !s.failing[e] } })),
      setEmptyLists: (emptyLists) => set({ emptyLists }),
      setBookingFailure: (bookingFailure) => set({ bookingFailure }),
      setActiveConfig: (activeConfig) => set({ activeConfig, adminOverride: null }),
      setAdminOverride: (adminOverride) => set({ adminOverride }),
      reset: () => set(initial),
    }),
    { name: 'tapza.networkLab', storage: persistStorage },
  ),
);
