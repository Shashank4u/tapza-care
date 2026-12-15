import type { DoseTiming, Medicine, Prescription } from '@/api/types';
import { addDays, daysBetween, toDateKey } from '@/lib/dates';

/** Pure scheduling logic for prescriptions — no React, unit-testable. */

export const TIMINGS: DoseTiming[] = ['morning', 'afternoon', 'night'];

/** Reminder hours per timing (local time). */
export const DOSE_HOUR: Record<DoseTiming, number> = { morning: 8, afternoon: 14, night: 21 };

export interface DoseRef {
  prescriptionId: string;
  medicine: Medicine;
  timing: DoseTiming;
  /** Stable key for "taken" state: rxId:medId:timing:YYYY-MM-DD */
  key: string;
}

export function doseKey(rxId: string, medId: string, timing: DoseTiming, date: Date): string {
  return `${rxId}:${medId}:${timing}:${toDateKey(date)}`;
}

/** Days remaining for a medicine (0 when the course has ended). */
export function daysLeft(rx: Prescription, med: Medicine, today = new Date()): number {
  const elapsed = daysBetween(new Date(rx.issuedAt), today);
  return Math.max(0, med.days - elapsed);
}

export function isActive(rx: Prescription, today = new Date()): boolean {
  return rx.medicines.some((m) => daysLeft(rx, m, today) > 0);
}

export function courseEnd(rx: Prescription): Date {
  const longest = Math.max(0, ...rx.medicines.map((m) => m.days));
  return addDays(new Date(rx.issuedAt), longest);
}

/** Medicines grouped by time of day for one prescription (or many), only those still running. */
export function scheduleFor(prescriptions: Prescription[], today = new Date()): Record<DoseTiming, DoseRef[]> {
  const out: Record<DoseTiming, DoseRef[]> = { morning: [], afternoon: [], night: [] };
  for (const rx of prescriptions) {
    for (const med of rx.medicines) {
      if (daysLeft(rx, med, today) <= 0) continue;
      for (const timing of med.timing) {
        if (!TIMINGS.includes(timing)) continue;
        out[timing].push({ prescriptionId: rx.id, medicine: med, timing, key: doseKey(rx.id, med.id, timing, today) });
      }
    }
  }
  return out;
}

export function countDoses(schedule: Record<DoseTiming, DoseRef[]>, taken: Record<string, boolean>): { total: number; taken: number } {
  const all = TIMINGS.flatMap((t) => schedule[t]);
  return { total: all.length, taken: all.filter((d) => taken[d.key]).length };
}

/** The timing the user should look at now. */
export function currentTiming(now = new Date()): DoseTiming {
  const h = now.getHours();
  return h < 12 ? 'morning' : h < 18 ? 'afternoon' : 'night';
}
