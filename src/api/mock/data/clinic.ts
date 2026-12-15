import type { Doctor, Prescription, Slot } from '@/api/types';
import { addDays } from '@/lib/dates';

export const CLINIC_NAME = 'Sri Sai Family Clinic, Vijayawada';

export const DOCTORS: Doctor[] = [
  {
    id: 'd1',
    name: 'Dr. Lakshmi Prasanna',
    specialty: 'General Physician',
    photoUrl: '',
    feeInr: 400,
    languages: ['Telugu', 'English', 'Hindi'],
    clinicName: CLINIC_NAME,
    experienceYears: 14,
  },
  {
    id: 'd2',
    name: 'Dr. Ravi Teja Kommineni',
    specialty: 'Cardiology',
    photoUrl: '',
    feeInr: 800,
    languages: ['Telugu', 'English'],
    clinicName: CLINIC_NAME,
    experienceYears: 18,
  },
  {
    id: 'd3',
    name: 'Dr. Ayesha Siddiqui',
    specialty: 'Paediatrics',
    photoUrl: '',
    feeInr: 500,
    languages: ['Urdu', 'Hindi', 'English', 'Telugu'],
    clinicName: CLINIC_NAME,
    experienceYears: 9,
  },
  {
    id: 'd4',
    name: 'Dr. Venkata Ramana',
    specialty: 'Dermatology',
    photoUrl: '',
    feeInr: 600,
    languages: ['Telugu', 'English'],
    clinicName: CLINIC_NAME,
    experienceYears: 11,
  },
  {
    id: 'd5',
    name: 'Dr. Sowmya Reddy',
    specialty: 'Pathology',
    photoUrl: '',
    feeInr: 300,
    languages: ['Telugu', 'Hindi', 'English'],
    clinicName: CLINIC_NAME,
    experienceYears: 7,
  },
  {
    id: 'd6',
    name: 'Dr. Arjun Mehta',
    specialty: 'Physiotherapy',
    photoUrl: '',
    feeInr: 450,
    languages: ['Hindi', 'English'],
    clinicName: CLINIC_NAME,
    experienceYears: 6,
  },
];

/** Deterministic pseudo-random so the same day always shows the same gaps. */
function seeded(n: number): number {
  const x = Math.sin(n) * 10000;
  return x - Math.floor(x);
}

const SLOT_STARTS = ['09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '16:00', '16:30', '17:00', '17:30', '18:00', '18:30', '19:00'];

/**
 * Slots for a doctor on a date. Sundays are closed (empty state),
 * past slots today are unavailable, and some are randomly pre-booked.
 */
export function generateSlots(doctorId: string, dateKey: string, taken: Set<string>): Slot[] {
  const date = new Date(`${dateKey}T00:00:00`);
  if (date.getDay() === 0) return [];
  const now = Date.now();
  const docSeed = doctorId.charCodeAt(1);
  return SLOT_STARTS.map((hhmm, i) => {
    const [h, m] = hhmm.split(':').map(Number);
    const start = new Date(date);
    start.setHours(h, m, 0, 0);
    const end = new Date(start.getTime() + 20 * 60 * 1000);
    const id = `${doctorId}_${dateKey}_${hhmm.replace(':', '')}`;
    const preBooked = seeded(docSeed * 97 + date.getDate() * 13 + i) < 0.3;
    return {
      id,
      doctorId,
      startsAt: start.toISOString(),
      endsAt: end.toISOString(),
      available: !preBooked && !taken.has(id) && start.getTime() > now,
    };
  });
}

/** Prescriptions are dated relative to today so the demo always has active courses. */
export function buildPrescriptions(): Prescription[] {
  const today = new Date();
  return [
    {
      id: 'rx1',
      issuedAt: addDays(today, -2).toISOString(),
      doctorName: 'Dr. Lakshmi Prasanna',
      clinicName: CLINIC_NAME,
      diagnosis: 'Viral fever with throat infection',
      medicines: [
        { id: 'm1', name: 'Dolo 650', dose: '1 tablet', days: 5, timing: ['morning', 'afternoon', 'night'], note: 'After food, only if fever' },
        { id: 'm2', name: 'Azithral 500', dose: '1 tablet', days: 3, timing: ['morning'], note: 'Before breakfast' },
        { id: 'm3', name: 'Cetirizine 10 mg', dose: '1 tablet', days: 5, timing: ['night'], note: 'May cause drowsiness' },
      ],
    },
    {
      id: 'rx2',
      issuedAt: addDays(today, -20).toISOString(),
      doctorName: 'Dr. Ravi Teja Kommineni',
      clinicName: CLINIC_NAME,
      diagnosis: 'Hypertension — follow-up',
      medicines: [
        { id: 'm4', name: 'Telma 40', dose: '1 tablet', days: 90, timing: ['morning'], note: 'Same time every day' },
        { id: 'm5', name: 'Ecosprin 75', dose: '1 tablet', days: 90, timing: ['afternoon'], note: 'After lunch' },
        { id: 'm6', name: 'Atorva 10', dose: '1 tablet', days: 90, timing: ['night'] },
      ],
    },
    {
      id: 'rx3',
      issuedAt: addDays(today, -75).toISOString(),
      doctorName: 'Dr. Venkata Ramana',
      clinicName: CLINIC_NAME,
      diagnosis: 'Contact dermatitis',
      medicines: [
        { id: 'm7', name: 'Betnovate-N cream', dose: 'Thin layer', days: 7, timing: ['morning', 'night'] },
        { id: 'm8', name: 'Levocet 5 mg', dose: '1 tablet', days: 10, timing: ['night'] },
      ],
    },
  ];
}

