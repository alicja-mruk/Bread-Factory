import { screen } from '@testing-library/react-native';

import { FactsCard } from '@/components/bread-detail/facts-card';
import { renderWithProviders } from '@/test/render';

describe('FactsCard', () => {
  it('shows the title and the rows that have a value', async () => {
    await renderWithProviders(
      <FactsCard
        title="Pieczenie"
        facts={[
          ['Piekarnik', '240 °C'],
          ['Para', null],
        ]}
      />,
    );
    expect(screen.getByText('Pieczenie')).toBeTruthy();
    expect(screen.getByText('Piekarnik')).toBeTruthy();
    expect(screen.getByText('240 °C')).toBeTruthy();
    expect(screen.queryByText('Para')).toBeNull();
  });

  it('renders nothing when no row has a value', async () => {
    await renderWithProviders(<FactsCard title="Pieczenie" facts={[['Para', null]]} />);
    expect(screen.queryByText('Pieczenie')).toBeNull();
  });

  it('works without a title', async () => {
    await renderWithProviders(<FactsCard title={null} facts={[['Rodzaj', 'Żytni']]} />);
    expect(screen.getByText('Żytni')).toBeTruthy();
  });
});
