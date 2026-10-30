import { screen } from '@testing-library/react-native';

import { StatTiles } from '@/components/bread-detail/stat-tiles';
import { renderWithProviders } from '@/test/render';

describe('StatTiles', () => {
  it('shows a big value, a label and an icon for each item', async () => {
    await renderWithProviders(
      <StatTiles
        items={[
          { key: 'hydration', label: 'Nawodnienie', value: '72 %', icon: 'water-percent' },
          { key: 'oven', label: 'Piekarnik', value: '240 °C', icon: 'fire' },
        ]}
      />,
    );
    expect(screen.getByText('72 %')).toBeTruthy();
    expect(screen.getByText('Nawodnienie')).toBeTruthy();
    expect(screen.getByTestId('icon-water-percent')).toBeTruthy();
    expect(screen.getByText('240 °C')).toBeTruthy();
    expect(screen.getByTestId('icon-fire')).toBeTruthy();
  });

  it('renders nothing for an empty list', async () => {
    await renderWithProviders(<StatTiles items={[]} />);
    expect(screen.queryByText(/./)).toBeNull();
  });
});
