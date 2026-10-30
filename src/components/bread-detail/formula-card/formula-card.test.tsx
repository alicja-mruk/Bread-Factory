import { screen } from '@testing-library/react-native';

import { FormulaCard } from '@/components/bread-detail/formula-card';
import { makeBread } from '@/test/fixtures';
import { renderWithProviders } from '@/test/render';

describe('FormulaCard', () => {
  it('shows each ingredient with its grams and its percentage of the flour', async () => {
    await renderWithProviders(<FormulaCard ingredients={makeBread().ingredients} />);

    expect(screen.getByText('720 g')).toBeTruthy();
    expect(screen.getByText('72 %')).toBeTruthy();
    expect(screen.getByText('100 %')).toBeTruthy();
  });

  it('explains what the percentages are relative to', async () => {
    await renderWithProviders(<FormulaCard ingredients={makeBread().ingredients} />);

    expect(screen.getByText(/mąka = 100%/)).toBeTruthy();
  });

  it('renders nothing without ingredients', async () => {
    await renderWithProviders(<FormulaCard ingredients={[]} />);

    expect(screen.queryByText(/mąka = 100%/)).toBeNull();
  });
});
