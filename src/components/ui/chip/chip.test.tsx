import { fireEvent, screen } from '@testing-library/react-native';

import { Chip } from '@/components/ui';
import { renderWithProviders } from '@/test/render';

describe('Chip', () => {
  it('calls onPress', async () => {
    const onPress = jest.fn();
    await renderWithProviders(<Chip label="Zakwas" onPress={onPress} />);
    await fireEvent.press(screen.getByText('Zakwas'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('shows a Material Community icon when asked', async () => {
    await renderWithProviders(<Chip label="Para" communityIcon="steam" />);
    expect(screen.getByTestId('icon-steam')).toBeTruthy();
  });
});
