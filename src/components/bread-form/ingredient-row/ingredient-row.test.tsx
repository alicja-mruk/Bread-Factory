import { fireEvent, screen } from '@testing-library/react-native';

import { IngredientRow } from '@/components/bread-form/ingredient-row';
import { renderWithProviders } from '@/test/render';

const setup = async (pct: number | null = 72) => {
  const handlers = { onRename: jest.fn(), onAmount: jest.fn(), onRemove: jest.fn() };
  await renderWithProviders(
    <IngredientRow
      index={1}
      row={{ name: 'Woda', grams: '720', kind: 'water' }}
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
});
