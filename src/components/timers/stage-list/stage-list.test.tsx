import { screen } from '@testing-library/react-native';

import { StageList } from '@/components/timers/stage-list';
import { renderWithProviders } from '@/test/render';

const stages = [
  { key: 'autolyse', minutes: 30 },
  { key: 'bulk', minutes: 240 },
  { key: 'bake', minutes: 45 },
] as const;

describe('StageList', () => {
  it('lists every stage with its duration', async () => {
    await renderWithProviders(<StageList stages={[...stages]} />);

    expect(screen.getByText('Autoliza')).toBeTruthy();
    expect(screen.getByText('30 min')).toBeTruthy();
    expect(screen.getByText('Fermentacja główna')).toBeTruthy();
    expect(screen.getByText('4 godz.')).toBeTruthy();
    expect(screen.getByText('45 min')).toBeTruthy();
  });

  it('marks finished stages with a check icon', async () => {
    await renderWithProviders(<StageList stages={[...stages]} doneKeys={['autolyse']} />);

    expect(screen.getAllByTestId('icon-check-circle-outline')).toHaveLength(1);
  });
});
