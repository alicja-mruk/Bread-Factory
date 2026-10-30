import { screen } from '@testing-library/react-native';

import { IngredientDiff } from '@/components/compare/ingredient-diff';
import { makeBread } from '@/test/fixtures';
import { renderWithProviders } from '@/test/render';

const a = makeBread({
  id: 'a',
  ingredients: [
    { name: 'Mąka', grams: 450 },
    { name: 'Woda', grams: 375 },
  ],
});
const b = makeBread({
  id: 'b',
  ingredients: [
    { name: 'Mąka', grams: 450 },
    { name: 'Woda', grams: 360 },
    { name: 'Sól', grams: 10 },
  ],
});

describe('IngredientDiff', () => {
  it('lists every ingredient with an amount per bread', async () => {
    await renderWithProviders(<IngredientDiff a={a} b={b} />);

    expect(screen.getByText('Woda')).toBeTruthy();
    expect(screen.getByText('375 g')).toBeTruthy();
    expect(screen.getByText('360 g')).toBeTruthy();
    expect(screen.getAllByText('450 g')).toHaveLength(2);
  });

  it('shows a dash where a bread has no such ingredient', async () => {
    await renderWithProviders(<IngredientDiff a={a} b={b} />);

    expect(screen.getByText('—')).toBeTruthy();
    expect(screen.getByText('10 g')).toBeTruthy();
  });
});
