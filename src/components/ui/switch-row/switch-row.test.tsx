import { fireEvent, screen } from '@testing-library/react-native';

import { SwitchRow } from '@/components/ui';
import { renderWithProviders } from '@/test/render';

describe('SwitchRow', () => {
  it.each([
    [false, true],
    [true, false],
  ])('turns %s into %s when the row is tapped', async (value, next) => {
    const onChange = jest.fn();
    await renderWithProviders(
      <SwitchRow label="Pokaż innym piekarzom" value={value} onChange={onChange} />,
    );
    await fireEvent.press(screen.getByRole('switch', { name: 'Pokaż innym piekarzom' }));

    expect(onChange).toHaveBeenCalledWith(next);
  });

  it('reports whether it is on', async () => {
    await renderWithProviders(
      <SwitchRow label="Pokaż innym piekarzom" value onChange={jest.fn()} />,
    );

    expect(screen.getByRole('switch', { name: 'Pokaż innym piekarzom' })).toBeChecked();
  });
});
