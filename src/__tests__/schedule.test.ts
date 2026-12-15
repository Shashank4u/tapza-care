import type { Prescription } from '@/api/types';
import { countDoses, daysLeft, isActive, scheduleFor } from '@/features/prescriptions/schedule';
import { addDays } from '@/lib/dates';

const today = new Date(2026, 11, 15, 10, 0);
const rx: Prescription = {
  id: 'rx',
  issuedAt: addDays(today, -2).toISOString(),
  doctorName: 'Dr. A',
  clinicName: 'C',
  medicines: [
    { id: 'a', name: 'Dolo 650', dose: '1 tab', days: 5, timing: ['morning', 'night'] },
    { id: 'b', name: 'Azithral', dose: '1 tab', days: 2, timing: ['morning'] },
  ],
};

describe('prescription schedule', () => {
  it('groups running medicines by time of day and skips finished ones', () => {
    const s = scheduleFor([rx], today);
    expect(s.morning.map((d) => d.medicine.id)).toEqual(['a']);
    expect(s.night.map((d) => d.medicine.id)).toEqual(['a']);
    expect(s.afternoon).toEqual([]);
    expect(daysLeft(rx, rx.medicines[1], today)).toBe(0);
    expect(isActive(rx, today)).toBe(true);
  });

  it('counts taken doses per day', () => {
    const s = scheduleFor([rx], today);
    const counts = countDoses(s, { [s.morning[0].key]: true });
    expect(counts).toEqual({ total: 2, taken: 1 });
    expect(s.morning[0].key).toBe('rx:a:morning:2026-12-15');
  });
});
