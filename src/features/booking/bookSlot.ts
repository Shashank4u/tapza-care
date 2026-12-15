import type { QueryClient } from '@tanstack/react-query';

import { ApiError, api } from '@/api/client';
import { queryKeys } from '@/api/queries';
import type { Slot } from '@/api/types';
import { haptic } from '@/lib/haptics';

import { useBookingStore, type NewBooking } from './bookingStore';

const setSlotAvailability = (qc: QueryClient, doctorId: string, dateKey: string, slotId: string, available: boolean) => {
  qc.setQueryData<Slot[]>(queryKeys.slots(doctorId, dateKey), (old) =>
    old?.map((s) => (s.id === slotId ? { ...s, available } : s)),
  );
};

/**
 * Optimistic booking.
 * 1. Write a "pending" booking and mark the slot taken in the cache — UI moves on immediately.
 * 2. POST /bookings in the background.
 * 3. Reconcile: confirm, or roll back with a reason the result screen can explain.
 * Returns the local id synchronously so the caller can navigate right away.
 */
export function bookSlot(qc: QueryClient, input: NewBooking & { dateKey: string }): string {
  const { dateKey, ...booking } = input;
  const store = useBookingStore.getState();
  const localId = store.addPending(booking);
  setSlotAvailability(qc, booking.doctorId, dateKey, booking.slotId, false);
  haptic.success();

  api
    .createBooking(booking.doctorId, booking.slotId)
    .then((server) => {
      useBookingStore.getState().confirm(localId, server);
      void qc.invalidateQueries({ queryKey: queryKeys.nextSlot(booking.doctorId) });
    })
    .catch((err: unknown) => {
      const conflict = err instanceof ApiError && err.isConflict;
      useBookingStore.getState().fail(localId, conflict ? 'conflict' : 'error');
      // 409: the slot really is gone, keep it greyed out. Anything else: give it back.
      if (!conflict) setSlotAvailability(qc, booking.doctorId, dateKey, booking.slotId, true);
      void qc.invalidateQueries({ queryKey: queryKeys.slots(booking.doctorId, dateKey) });
      haptic.error();
    });

  return localId;
}
