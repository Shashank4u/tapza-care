import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import type { Booking } from '@/api/types';
import { persistStorage } from '@/lib/storage';

/**
 * Client-side view of bookings. A booking is shown the instant the user
 * confirms (status "pending"), then reconciled with the server:
 *   pending → confirmed  (201)
 *   pending → failed     (409 conflict / 5xx / offline)
 */

export type LocalBookingStatus = 'pending' | 'confirmed' | 'failed';
export type BookingFailureReason = 'conflict' | 'error';

export interface LocalBooking {
  localId: string;
  doctorId: string;
  doctorName: string;
  specialty: string;
  slotId: string;
  startsAt: string;
  feeInr: number;
  serviceName?: string;
  status: LocalBookingStatus;
  serverId?: string;
  failure?: BookingFailureReason;
  createdAt: string;
}

export type NewBooking = Omit<LocalBooking, 'localId' | 'status' | 'createdAt' | 'serverId' | 'failure'>;

interface BookingState {
  bookings: LocalBooking[];
  addPending: (b: NewBooking) => string;
  confirm: (localId: string, server: Booking) => void;
  fail: (localId: string, reason: BookingFailureReason) => void;
  dismissFailed: (localId: string) => void;
}

let counter = 0;
const newLocalId = () => `local-${Date.now().toString(36)}-${(counter++).toString(36)}`;

const update = (list: LocalBooking[], localId: string, patch: Partial<LocalBooking>) =>
  list.map((b) => (b.localId === localId ? { ...b, ...patch } : b));

export const useBookingStore = create<BookingState>()(
  persist(
    (set) => ({
      bookings: [],
      addPending: (b) => {
        const localId = newLocalId();
        set((s) => ({
          bookings: [{ ...b, localId, status: 'pending', createdAt: new Date().toISOString() }, ...s.bookings],
        }));
        return localId;
      },
      confirm: (localId, server) =>
        set((s) => ({ bookings: update(s.bookings, localId, { status: 'confirmed', serverId: server.id, startsAt: server.startsAt }) })),
      fail: (localId, reason) => set((s) => ({ bookings: update(s.bookings, localId, { status: 'failed', failure: reason }) })),
      dismissFailed: (localId) => set((s) => ({ bookings: s.bookings.filter((b) => !(b.localId === localId && b.status === 'failed')) })),
    }),
    {
      name: 'tapza.bookings',
      storage: persistStorage,
      // A "pending" booking that survived an app kill never got its answer: treat as failed.
      onRehydrateStorage: () => (state) => {
        state?.bookings.forEach((b) => {
          if (b.status === 'pending') state.fail(b.localId, 'error');
        });
      },
    },
  ),
);

export const selectVisibleBookings = (s: BookingState) => s.bookings.filter((b) => b.status !== 'failed');
