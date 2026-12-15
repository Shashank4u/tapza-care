/** Date helpers. All in device-local time (clinic and patient share a timezone). */

export function addDays(d: Date, n: number): Date {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
}

/** YYYY-MM-DD in local time (not UTC — avoids the 5:30 IST off-by-one). */
export function toDateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function fromDateKey(key: string): Date {
  return new Date(`${key}T00:00:00`);
}

export function isSameDay(a: Date, b: Date): boolean {
  return toDateKey(a) === toDateKey(b);
}

/** Next `n` days starting today. */
export function nextDays(n: number, from = new Date()): Date[] {
  return Array.from({ length: n }, (_, i) => addDays(from, i));
}

export function daysBetween(a: Date, b: Date): number {
  const ms = fromDateKey(toDateKey(b)).getTime() - fromDateKey(toDateKey(a)).getTime();
  return Math.round(ms / 86_400_000);
}
