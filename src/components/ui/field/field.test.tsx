import { fireEvent, screen } from '@testing-library/react-native';

import { Field } from '@/components/ui';
import { renderWithProviders } from '@/test/render';

describe('Field', () => {
  it('shows the label, the suffix and reports typing', async () => {
    const onChangeText = jest.fn();
    await renderWithProviders(
      <Field label="Waga" suffix="g" value="" onChangeText={onChangeText} placeholder="900" />,
    );
    expect(screen.getByText('Waga')).toBeTruthy();
    expect(screen.getByText('g')).toBeTruthy();
    await fireEvent.changeText(screen.getByPlaceholderText('900'), '880');
    expect(onChangeText).toHaveBeenCalledWith('880');
  });

  it('can show a leading icon', async () => {
    await renderWithProviders(
      <Field label="E-mail" icon="mail-outline" value="" onChangeText={() => {}} />,
    );
    expect(screen.getByTestId('icon-mail-outline')).toBeTruthy();
  });
});
