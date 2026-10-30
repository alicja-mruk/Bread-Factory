import { fireEvent, screen } from '@testing-library/react-native';

import { Button } from '@/components/ui';
import { renderWithProviders } from '@/test/render';

describe('Button', () => {
  it('calls onPress', async () => {
    const onPress = jest.fn();
    await renderWithProviders(<Button label="Zapisz" onPress={onPress} />);
    await fireEvent.press(screen.getByText('Zapisz'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it.each([
    ['loading', { loading: true }],
    ['disabled', { disabled: true }],
  ])('ignores presses while %s', async (_state, props) => {
    const onPress = jest.fn();
    await renderWithProviders(<Button label="Zapisz" onPress={onPress} {...props} />);
    await fireEvent.press(screen.getByRole('button'));
    expect(onPress).not.toHaveBeenCalled();
  });

  it('hides the label while loading', async () => {
    await renderWithProviders(<Button label="Zapisz" onPress={() => {}} loading />);
    expect(screen.queryByText('Zapisz')).toBeNull();
  });
});
