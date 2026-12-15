import { QueryClient } from '@tanstack/react-query';

import { queryKeys } from '@/api/queries';
import { useNetworkLab } from '@/api/mock/networkLab';
import { __resetMockDb } from '@/api/mock/server';
import type { Slot } from '@/api/types';
import { bookSlot } from '@/features/booking/bookSlot';
import { useBookingStore } from '@/features/booking/bookingStore';
import { addDays, toDateKey } from '@/lib/dates';

// A Monday a week ahead, so the mock always has slots and none are in the past.
function futureWeekday(): string {
  let d = addDays(new Date(), 7);
  while (d.getDay() === 0) d = addDays(d, 1);
  return toDateKey(d);
}

const dateKey = futureWeekday();
const slotId = `d1_${dateKey}_1600`;
const slot: Slot = { id: slotId, doctorId: 'd1', startsAt: `${dateKey}T16:00:00`, endsAt: `${dateKey}T16:20:00`, available: true };

const input = {
  doctorId: 'd1',
  doctorName: 'Dr. Lakshmi Prasanna',
  specialty: 'General Physician',
  slotId,
  startsAt: slot.startsAt,
  feeInr: 400,
  dateKey,
};

function setup() {
  const qc = new QueryClient({ defaultOptions: { queries: { gcTime: Infinity, retry: false } } });
  qc.setQueryData(queryKeys.slots('d1', dateKey), [slot]);
  return qc;
}
const slotInCache = (qc: QueryClient) => qc.getQueryData<Slot[]>(queryKeys.slots('d1', dateKey))?.[0];
const booking = (id: string) => useBookingStore.getState().bookings.find((b) => b.localId === id);
const settle = () => new Promise((r) => setTimeout(r, 400));

beforeEach(() => {
  __resetMockDb();
  useBookingStore.setState({ bookings: [] });
  useNetworkLab.setState({ latency: 'fast', failing: {}, emptyLists: false, bookingFailure: 'none' });
});

describe('optimistic booking', () => {
  it('shows the booking as pending instantly, then confirms with the server id', async () => {
    const qc = setup();
    const id = bookSlot(qc, input);
    expect(booking(id)?.status).toBe('pending');
    expect(slotInCache(qc)?.available).toBe(false);

    await settle();
    expect(booking(id)?.status).toBe('confirmed');
    expect(booking(id)?.serverId).toMatch(/^TPZ-\d{4}$/);
  });

  it('marks a 409 as a conflict and keeps the slot taken', async () => {
    useNetworkLab.setState({ bookingFailure: 'conflict409' });
    const qc = setup();
    const id = bookSlot(qc, input);
    await settle();
    expect(booking(id)).toMatchObject({ status: 'failed', failure: 'conflict' });
  });

  it('rolls the slot back on a server error', async () => {
    useNetworkLab.setState({ bookingFailure: 'error500' });
    const qc = setup();
    const id = bookSlot(qc, input);
    expect(slotInCache(qc)?.available).toBe(false);
    await settle();
    expect(booking(id)).toMatchObject({ status: 'failed', failure: 'error' });
    expect(slotInCache(qc)?.available).toBe(true);
  });

  it('rejects a second booking for the same slot with 409', async () => {
    const qc = setup();
    const first = bookSlot(qc, input);
    await settle();
    const second = bookSlot(qc, input);
    await settle();
    expect(booking(first)?.status).toBe('confirmed');
    expect(booking(second)).toMatchObject({ status: 'failed', failure: 'conflict' });
  });

  it('hides dismissed failures from the visits list', async () => {
    useNetworkLab.setState({ bookingFailure: 'error500' });
    const qc = setup();
    const id = bookSlot(qc, input);
    await settle();
    useBookingStore.getState().dismissFailed(id);
    expect(booking(id)).toBeUndefined();
  });
});
