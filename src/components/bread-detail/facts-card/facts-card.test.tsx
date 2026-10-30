import { screen } from '@testing-library/react-native';

import { FactsCard } from '@/components/bread-detail/facts-card';
import { renderWithProviders } from '@/test/render';

describe('FactsCard', () => {
  it('shows the title, and an icon and value for each row that has one', async () => {
    await renderWithProviders(
      <FactsCard
        title="Pieczenie"
        titleIcon="fire"
        facts={[
          { label: 'Sposób pieczenia', value: 'Garnek żeliwny', icon: 'pot-steam-outline' },
          { label: 'Para', value: null, icon: 'steam' },
        ]}
      />,
    );
    expect(screen.getByText('Pieczenie')).toBeTruthy();
    expect(screen.getByTestId('icon-fire')).toBeTruthy();
    expect(screen.getByTestId('icon-pot-steam-outline')).toBeTruthy();
    expect(screen.getByText('Sposób pieczenia')).toBeTruthy();
    expect(screen.getByText('Garnek żeliwny')).toBeTruthy();
    expect(screen.queryByText('Para')).toBeNull();
    expect(screen.queryByTestId('icon-steam')).toBeNull();
  });

  it('renders nothing when no row has a value', async () => {
    await renderWithProviders(
      <FactsCard title="Pieczenie" facts={[{ label: 'Para', value: null, icon: 'steam' }]} />,
    );
    expect(screen.queryByText('Pieczenie')).toBeNull();
  });

  it('works without a title', async () => {
    await renderWithProviders(
      <FactsCard
        title={null}
        facts={[{ label: 'Rodzaj', value: 'Żytni', icon: 'bread-slice-outline' }]}
      />,
    );
    expect(screen.getByText('Żytni')).toBeTruthy();
  });
});
