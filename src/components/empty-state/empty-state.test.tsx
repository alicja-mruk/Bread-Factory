import { screen } from '@testing-library/react-native';

import { EmptyState } from '@/components/empty-state';
import { renderWithProviders } from '@/test/render';

describe('EmptyState', () => {
  it('shows the title and the help text', async () => {
    await renderWithProviders(<EmptyState title="Pusto" help="Dodaj coś." />);

    expect(screen.getByText('Pusto')).toBeTruthy();
    expect(screen.getByText('Dodaj coś.')).toBeTruthy();
  });
});
