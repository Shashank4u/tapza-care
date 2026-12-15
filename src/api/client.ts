import { handleRequest } from './mock/server';
import type { Booking, Doctor, Prescription, Slot } from './types';

/**
 * The only module screens talk to for data. Today it routes to the in-process
 * mock; pointing it at a real server means replacing `transport` with fetch.
 */

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
  get isConflict(): boolean {
    return this.status === 409;
  }
}

type Transport = typeof handleRequest;
const transport: Transport = handleRequest;

async function request<T>(method: 'GET' | 'POST', url: string, body?: unknown): Promise<T> {
  let res;
  try {
    res = await transport(method, url, body);
  } catch {
    throw new ApiError(0, 'Network unavailable');
  }
  if (res.status >= 400) {
    const msg = (res.body as { error?: string } | null)?.error ?? `HTTP ${res.status}`;
    throw new ApiError(res.status, msg);
  }
  return res.body as T;
}

export const api = {
  /** Returns raw JSON on purpose: the config is validated by the caller. */
  getConfig: () => request<unknown>('GET', '/config'),
  getDoctors: () => request<Doctor[]>('GET', '/doctors'),
  getSlots: (doctorId: string, date: string) =>
    request<Slot[]>('GET', `/slots?doctorId=${encodeURIComponent(doctorId)}&date=${date}`),
  createBooking: (doctorId: string, slotId: string) => request<Booking>('POST', '/bookings', { doctorId, slotId }),
  getPrescriptions: () => request<Prescription[]>('GET', '/prescriptions'),
};
