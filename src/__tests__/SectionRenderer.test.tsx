import { render, screen } from '@testing-library/react-native';
import type { ReactNode } from 'react';

import { FALLBACK_THEME } from '@/theme/defaults';
import { AppThemeProvider } from '@/theme/ThemeProvider';
import type { SectionConfig } from '@/api/types';
import { SectionRenderer } from '@/features/home/sections/SectionRenderer';

jest.mock('expo-router', () => ({ router: { push: jest.fn() } }));

const wrap = (ui: ReactNode) => render(<AppThemeProvider config={FALLBACK_THEME}>{ui}</AppThemeProvider>);

const section = (over: Partial<SectionConfig>): SectionConfig => ({
  id: 's',
  type: 'offer_strip',
  background: { kind: 'color', value: '@surface' },
  title: '',
  items: [],
  ...over,
});

describe('SectionRenderer', () => {
  it('renders nothing (and does not throw) for an unknown section type', () => {
    const { toJSON } = wrap(<SectionRenderer section={section({ type: 'hologram_carousel', items: [{ a: 1 }] })} />);
    expect(toJSON()).toBeNull();
  });

  it('renders an offer strip message', () => {
    wrap(<SectionRenderer section={section({ items: [{ message: 'Free BP check today', icon: 'heart' }] })} />);
    expect(screen.getByText('Free BP check today')).toBeTruthy();
  });

  it('renders nothing when every item is malformed', () => {
    const { toJSON } = wrap(<SectionRenderer section={section({ type: 'service_grid', items: [{ name: 'No price' }, 'junk', null] })} />);
    expect(toJSON()).toBeNull();
  });

  it('renders valid service items with rupee prices and skips broken ones', () => {
    wrap(
      <SectionRenderer
        section={section({
          type: 'service_grid',
          title: 'Popular checkups',
          items: [
            { id: 'a', name: 'Thyroid profile', priceInr: 549, icon: 'pulse', badge: '20% off' },
            { id: 'b', name: 'Broken', priceInr: -1 },
          ],
        })}
      />,
    );
    expect(screen.getByText('Popular checkups')).toBeTruthy();
    expect(screen.getByText('Thyroid profile')).toBeTruthy();
    expect(screen.getByText('₹549')).toBeTruthy();
    expect(screen.queryByText('Broken')).toBeNull();
  });
});
