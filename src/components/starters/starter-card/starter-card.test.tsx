import { screen } from '@testing-library/react-native';

import { StarterCard } from '@/components/starters/starter-card';
import type { Starter } from '@/lib/types';
import { renderWithProviders } from '@/test/render';

jest.mock('expo-router', () => ({ router: { push: jest.fn() } }));

const NOW = new Date('2026-10-30T12:00:00Z').getTime();

const starter = (feedings: Starter['feedings']): Starter => ({
  id: 's',
  user_id: 'u',
  name: 'Żytni Zenek',
  flour: 'Żytnia typ 720',
  hydration_pct: 100,
  note: null,
  archived: false,
  created_at: '2026-10-01T00:00:00Z',
  feedings,
});

const fed = (iso: string) => ({
  id: 'f',
  starter_id: 's',
  fed_at: iso,
  starter_g: 20,
  flour_g: 20,
  water_g: 20,
  note: null,
});

describe('StarterCard', () => {
  it.each([
    ['2026-10-30T06:00:00Z', 'Karmiony 6 godz. temu', 'Świeżo nakarmiony'],
    ['2026-10-20T12:00:00Z', 'Karmiony 240 godz. temu', 'Głodny'],
  ])('fed at %s', async (iso, ago, status) => {
    await renderWithProviders(<StarterCard starter={starter([fed(iso)])} now={NOW} />);

    expect(screen.getByText(ago)).toBeTruthy();
    expect(screen.getByText(status)).toBeTruthy();
  });

  it('says when it was never fed', async () => {
    await renderWithProviders(<StarterCard starter={starter([])} now={NOW} />);

    expect(screen.getByText('Jeszcze nie karmiony')).toBeTruthy();
    expect(screen.getByText('Żytni Zenek')).toBeTruthy();
  });
});
