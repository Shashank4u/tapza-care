import type { ComponentType } from 'react';

import type { SectionConfig } from '@/api/types';

import { CategoryChips } from './CategoryChips';
import { DoctorCarousel } from './DoctorCarousel';
import { HeroBanner } from './HeroBanner';
import { OfferStrip } from './OfferStrip';
import { parseChips, parseDoctorRefs, parseHero, parseOffers, parseQuickActions, parseServices } from './parseItems';
import { QuickActions } from './QuickActions';
import { ServiceGrid } from './ServiceGrid';

/**
 * The one place that knows which section types exist.
 * Adding a type = one parser + one component + one line here.
 */
interface SectionDefinition<T> {
  parse: (items: unknown[]) => T[];
  Component: ComponentType<{ section: SectionConfig; items: T[] }>;
  /** If true, a section with zero valid items renders nothing. */
  requiresItems: boolean;
}

function define<T>(def: SectionDefinition<T>): SectionDefinition<unknown> {
  return def as unknown as SectionDefinition<unknown>;
}

export const SECTION_REGISTRY: Record<string, SectionDefinition<unknown>> = {
  hero_banner: define({ parse: parseHero, Component: HeroBanner, requiresItems: false }),
  category_chips: define({ parse: parseChips, Component: CategoryChips, requiresItems: true }),
  quick_actions: define({ parse: parseQuickActions, Component: QuickActions, requiresItems: true }),
  service_grid: define({ parse: parseServices, Component: ServiceGrid, requiresItems: true }),
  doctor_carousel: define({ parse: parseDoctorRefs, Component: DoctorCarousel, requiresItems: true }),
  offer_strip: define({ parse: parseOffers, Component: OfferStrip, requiresItems: true }),
};

export function isKnownSectionType(type: string): boolean {
  return Object.prototype.hasOwnProperty.call(SECTION_REGISTRY, type);
}
