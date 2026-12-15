import { Component, memo, useMemo, type ReactNode } from 'react';

import type { SectionConfig } from '@/api/types';

import { isKnownSectionType, SECTION_REGISTRY } from './registry';

/**
 * Renders one config section.
 * - unknown type → null (forward compatible with newer configs)
 * - no valid items → null
 * - a render error inside one section → that section disappears, the rest of home stays
 */
function SectionRendererBase({ section }: { section: SectionConfig }) {
  const def = isKnownSectionType(section.type) ? SECTION_REGISTRY[section.type] : undefined;
  const items = useMemo(() => (def ? def.parse(section.items) : []), [def, section.items]);
  if (!def) return null;
  if (def.requiresItems && items.length === 0) return null;
  const { Component: Section } = def;
  return (
    <SectionErrorBoundary id={section.id}>
      <Section section={section} items={items} />
    </SectionErrorBoundary>
  );
}

export const SectionRenderer = memo(SectionRendererBase);

class SectionErrorBoundary extends Component<{ id: string; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: unknown) {
    if (__DEV__) console.warn(`[home] section "${this.props.id}" crashed and was hidden`, error);
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}
