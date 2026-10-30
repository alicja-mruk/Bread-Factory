import { screen } from '@testing-library/react-native';

import { NutritionCard } from '@/components/bread-detail/nutrition-card';
import { analyzeNutrition } from '@/lib/nutrition';
import type { Ingredient } from '@/lib/types';
import { renderWithProviders } from '@/test/render';

const ingredients: Ingredient[] = [
  { name: 'Mąka pszenna', grams: 1000, kind: 'flour' },
  { name: 'Woda', grams: 700, kind: 'water' },
  { name: 'Masło', grams: 100, kind: 'other' },
];

describe('NutritionCard', () => {
  it('shows the whole loaf, 100 g and a slice', async () => {
    await renderWithProviders(
      <NutritionCard nutrition={analyzeNutrition(ingredients, 1500, null)} />,
    );

    expect(screen.getByText('Wartość energetyczna')).toBeTruthy();
    expect(screen.getByText('Cały bochenek')).toBeTruthy();
    expect(screen.getByText('4357 kcal')).toBeTruthy();
    expect(screen.getByText('W 100 g')).toBeTruthy();
    expect(screen.getByText('290 kcal')).toBeTruthy();
    expect(screen.getByText('Kromka (50 g)')).toBeTruthy();
    expect(screen.getByText('145 kcal')).toBeTruthy();
  });

  it('lists where the calories come from, biggest first, without the ones with none', async () => {
    await renderWithProviders(
      <NutritionCard nutrition={analyzeNutrition(ingredients, 1500, null)} />,
    );

    expect(screen.getByText('84 %')).toBeTruthy();
    expect(screen.getByText('16 %')).toBeTruthy();
    expect(screen.queryByText('Woda')).toBeNull();
  });

  it('names the ingredients that have no calorie data', async () => {
    await renderWithProviders(
      <NutritionCard
        nutrition={analyzeNutrition(
          [...ingredients, { name: 'Pomidorki suszone', grams: 60, kind: 'other' }],
          null,
          null,
        )}
      />,
    );

    expect(screen.getByText(/Brak danych o kaloriach: Pomidorki suszone/)).toBeTruthy();
  });

  it('renders nothing without calorie data', async () => {
    await renderWithProviders(<NutritionCard nutrition={null} />);

    expect(screen.queryByText('Wartość energetyczna')).toBeNull();
  });
});
