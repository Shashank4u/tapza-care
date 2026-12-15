/**
 * Item parsers per section type. Config items are `unknown[]`: each parser
 * keeps only well-formed items, so one typo drops one tile, not the section.
 * Pure functions — unit-tested without rendering.
 */

type Rec = Record<string, unknown>;
const isRec = (v: unknown): v is Rec => typeof v === 'object' && v !== null && !Array.isArray(v);
const s = (v: unknown): string | undefined => (typeof v === 'string' && v.trim() ? v : undefined);
const n = (v: unknown): number | undefined => (typeof v === 'number' && Number.isFinite(v) ? v : undefined);

function parseList<T>(items: unknown[], parse: (r: Rec) => T | null): T[] {
  const out: T[] = [];
  for (const it of items) {
    if (!isRec(it)) continue;
    const p = parse(it);
    if (p) out.push(p);
  }
  return out;
}

export interface HeroItem {
  subtitle?: string;
  ctaLabel?: string;
  ctaRoute?: string;
  decoration?: 'diyas';
}
export const parseHero = (items: unknown[]): HeroItem[] => {
  const parsed = parseList(items, (r) => ({
    subtitle: s(r.subtitle),
    ctaLabel: s(r.ctaLabel),
    ctaRoute: s(r.ctaRoute),
    decoration: r.decoration === 'diyas' ? ('diyas' as const) : undefined,
  }));
  // A hero is still meaningful with no items (title + greeting).
  return parsed.length ? parsed : [{}];
};

export interface ChipItem {
  id: string;
  label: string;
  icon: string;
  route?: string;
}
export const parseChips = (items: unknown[]): ChipItem[] =>
  parseList(items, (r) => {
    const id = s(r.id);
    const label = s(r.label);
    if (!id || !label) return null;
    return { id, label, icon: s(r.icon) ?? 'ellipse', route: s(r.route) };
  });

export type QuickActionItem = ChipItem;
export const parseQuickActions = parseChips;

export interface ServiceItem {
  id: string;
  name: string;
  priceInr: number;
  imageUrl?: string;
  icon?: string;
  badge?: string;
  doctorId?: string;
}
export const parseServices = (items: unknown[]): ServiceItem[] =>
  parseList(items, (r) => {
    const id = s(r.id);
    const name = s(r.name);
    const priceInr = n(r.priceInr);
    if (!id || !name || priceInr === undefined || priceInr < 0) return null;
    return { id, name, priceInr, imageUrl: s(r.imageUrl), icon: s(r.icon), badge: s(r.badge), doctorId: s(r.doctorId) };
  });

export interface DoctorRefItem {
  doctorId: string;
}
export const parseDoctorRefs = (items: unknown[]): DoctorRefItem[] =>
  parseList(items, (r) => {
    const doctorId = s(r.doctorId);
    return doctorId ? { doctorId } : null;
  });

export interface OfferItem {
  message: string;
  icon?: string;
}
export const parseOffers = (items: unknown[]): OfferItem[] =>
  parseList(items, (r) => {
    const message = s(r.message);
    return message ? { message, icon: s(r.icon) } : null;
  });
