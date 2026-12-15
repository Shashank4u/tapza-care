import { useQuery } from '@tanstack/react-query';

import { addDays, toDateKey } from '@/lib/dates';

import { api } from './client';
import type { Slot } from './types';

export const queryKeys = {
  doctors: ['doctors'] as const,
  slots: (doctorId: string, date: string) => ['slots', doctorId, date] as const,
  prescriptions: ['prescriptions'] as const,
  nextSlot: (doctorId: string) => ['nextSlot', doctorId] as const,
};

export function useDoctors() {
  return useQuery({ queryKey: queryKeys.doctors, queryFn: api.getDoctors, staleTime: 5 * 60_000 });
}

export function useDoctor(id: string | undefined) {
  const q = useDoctors();
  return { ...q, doctor: q.data?.find((d) => d.id === id) };
}

export function useSlots(doctorId: string, date: string | null) {
  return useQuery({
    queryKey: queryKeys.slots(doctorId, date ?? ''),
    queryFn: () => api.getSlots(doctorId, date as string),
    enabled: !!date,
    staleTime: 30_000,
  });
}

/** First open slot today or tomorrow — powers the doctor carousel. */
export function useNextSlot(doctorId: string) {
  return useQuery({
    queryKey: queryKeys.nextSlot(doctorId),
    staleTime: 60_000,
    queryFn: async (): Promise<Slot | null> => {
      for (let i = 0; i < 2; i++) {
        const slots = await api.getSlots(doctorId, toDateKey(addDays(new Date(), i)));
        const open = slots.find((s) => s.available);
        if (open) return open;
      }
      return null;
    },
  });
}

export function usePrescriptions() {
  return useQuery({ queryKey: queryKeys.prescriptions, queryFn: api.getPrescriptions, staleTime: 5 * 60_000 });
}
