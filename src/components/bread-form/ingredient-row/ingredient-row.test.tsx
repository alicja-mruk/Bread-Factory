import { fireEvent, screen } from '@testing-library/react-native';

import { IngredientRow } from '@/components/bread-form/ingredient-row';
import { renderWithProviders } from '@/test/render';

type Overrides = { name?: string; grams?: string; kcal?: string };

const setup = async (pct: number | null = 72, overrides: Overrides = {}) => {
  const handlers = {
    onRename: jest.fn(),
    onAmount: jest.fn(),
    onKcal: jest.fn(),
    onRemove: jest.fn(),
  };
  await renderWithProviders(
    <IngredientRow
      index={1}
      row={{ name: 'Woda', grams: '720', kind: 'water', kcal: '', ...overrides }}
      pct={pct}
      {...handlers}
    />,
  );

  return handlers;
};

describe('IngredientRow', () => {
  it('shows the name and amount, and the percentage next to them', async () => {
    await setup();
    expect(screen.getByLabelText('Nazwa 2').props.value).toBe('Woda');
    expect(screen.getByLabelText('Ilość 2').props.value).toBe('720');
    expect(screen.getByText('72 %')).toBeTruthy();
  });

  it('shows no percentage until it can be calculated', async () => {
    await setup(null);
    expect(screen.queryByText(/%/)).toBeNull();
  });

  it('reports edits and removal', async () => {
    const { onRename, onAmount, onRemove } = await setup();
    await fireEvent.changeText(screen.getByLabelText('Nazwa 2'), 'Mleko');
    await fireEvent.changeText(screen.getByLabelText('Ilość 2'), '300');
    await fireEvent.press(screen.getByLabelText('Usuń składnik'));
    expect(onRename).toHaveBeenCalledWith('Mleko');
    expect(onAmount).toHaveBeenCalledWith('300');
    expect(onRemove).toHaveBeenCalled();
  });

  it('reports a typed calorie value', async () => {
    const { onKcal } = await setup();
    await fireEvent.changeText(screen.getByLabelText('kcal / 100 g 2'), '258');
    expect(onKcal).toHaveBeenCalledWith('258');
  });

  it.each([
    ['a known ingredient shows the table value as a hint', { name: 'Mąka', grams: '500' }, '364'],
    ['an unknown ingredient asks for a value', { name: 'Aronia', grams: '100' }, 'wpisz kcal'],
  ])('%s', async (_label, overrides, placeholder) => {
    await setup(null, overrides);
    expect(screen.getByLabelText('kcal / 100 g 2').props.placeholder).toBe(placeholder);
  });

  it.each([
    ['from the table', { name: 'Mąka', grams: '500' }, '1820 kcal'],
    [
      'from the typed value when there is one',
      { name: 'Mąka', grams: '500', kcal: '300' },
      '1500 kcal',
    ],
    ['for water, which has none', { name: 'Woda', grams: '720' }, '0 kcal'],
  ])('shows the calories of the row %s', async (_label, overrides, expected) => {
    await setup(null, overrides);
    expect(screen.getByText(expected)).toBeTruthy();
  });

  it('shows no calories for an unknown ingredient', async () => {
    await setup(null, { name: 'Aronia', grams: '100' });
    expect(screen.queryByText(/kcal$/)).toBeNull();
  });
});
