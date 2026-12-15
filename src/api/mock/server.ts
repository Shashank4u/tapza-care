import type { Booking } from '@/api/types';

import { buildPrescriptions, DOCTORS, generateSlots } from './data/clinic';
import { FESTIVAL_CONFIG, NORMAL_CONFIG } from './data/configs';
import { LATENCY_MS, useNetworkLab, type Endpoint } from './networkLab';

/**
 * In-process mock of the Tapza API. It speaks HTTP-ish (method, path,
 * status, JSON body) so `client.ts` could swap it for `fetch` without
 * touching any caller.
 */

export interface MockResponse {
  status: number;
  body: unknown;
}

/** Slots booked during this app session (the "database"). */
const takenSlots = new Set<string>();
const bookings: Booking[] = [];

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** ±25% jitter so skeletons don't all resolve in lockstep. */
function jitter(ms: number): number {
  return Math.round(ms * (0.75 + Math.random() * 0.5));
}

function endpointOf(path: string): Endpoint | null {
  if (path.startsWith('/config')) return 'config';
  if (path.startsWith('/doctors')) return 'doctors';
  if (path.startsWith('/slots')) return 'slots';
  if (path.startsWith('/bookings')) return 'bookings';
  if (path.startsWith('/prescriptions')) return 'prescriptions';
  return null;
}

/** Deep copy so callers can never mutate the "server" data. */
const clone = <T,>(v: T): T => JSON.parse(JSON.stringify(v)) as T;

export async function handleRequest(method: 'GET' | 'POST', url: string, body?: unknown): Promise<MockResponse> {
  const lab = useNetworkLab.getState();
  await sleep(jitter(LATENCY_MS[lab.latency]));

  const [path, query = ''] = url.split('?');
  const params = new URLSearchParams(query);
  const endpoint = endpointOf(path);
  if (!endpoint) return { status: 404, body: { error: 'Not found' } };
  if (lab.failing[endpoint]) return { status: 500, body: { error: 'Simulated server error' } };

  if (method === 'GET' && path === '/config') {
    const config = lab.adminOverride ?? (lab.activeConfig === 'festival' ? FESTIVAL_CONFIG : NORMAL_CONFIG);
    return { status: 200, body: clone(config) };
  }

  if (method === 'GET' && path === '/doctors') {
    return { status: 200, body: lab.emptyLists ? [] : clone(DOCTORS) };
  }

  if (method === 'GET' && path === '/slots') {
    const doctorId = params.get('doctorId');
    const date = params.get('date');
    if (!doctorId || !date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return { status: 400, body: { error: 'doctorId and date=YYYY-MM-DD are required' } };
    }
    if (lab.emptyLists) return { status: 200, body: [] };
    return { status: 200, body: generateSlots(doctorId, date, takenSlots) };
  }

  if (method === 'POST' && path === '/bookings') {
    const { doctorId, slotId } = (body ?? {}) as { doctorId?: string; slotId?: string };
    if (!doctorId || !slotId) return { status: 400, body: { error: 'doctorId and slotId are required' } };
    if (lab.bookingFailure === 'error500') return { status: 500, body: { error: 'Simulated booking failure' } };
    if (lab.bookingFailure === 'conflict409' || takenSlots.has(slotId)) {
      takenSlots.add(slotId);
      return { status: 409, body: { error: 'Slot already taken' } };
    }
    // slotId encodes date + time: d1_2026-12-15_0930
    const [, dateKey, hhmm] = slotId.split('_');
    const startsAt = new Date(`${dateKey}T${hhmm.slice(0, 2)}:${hhmm.slice(2)}:00`).toISOString();
    takenSlots.add(slotId);
    const booking: Booking = {
      id: `TPZ-${Math.floor(1000 + Math.random() * 9000)}`,
      doctorId,
      slotId,
      startsAt,
      status: 'confirmed',
      createdAt: new Date().toISOString(),
    };
    bookings.push(booking);
    return { status: 201, body: clone(booking) };
  }

  if (method === 'GET' && path === '/prescriptions') {
    return { status: 200, body: lab.emptyLists ? [] : buildPrescriptions() };
  }

  return { status: 405, body: { error: 'Method not allowed' } };
}

/** Test helper. */
export function __resetMockDb(): void {
  takenSlots.clear();
  bookings.length = 0;
}
