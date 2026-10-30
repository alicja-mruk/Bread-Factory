import { fireEvent, screen } from '@testing-library/react-native';

import { Button, Chip, Divider, Field, RatingLabel, Stars } from '@/components/ui';
import { renderWithProviders } from '@/test/render';

describe('Stars', () => {
  it('shows five stars, filling the first n', async () => {
    await renderWithProviders(<Stars value={3} />);
    expect(screen.getAllByTestId('icon-star')).toHaveLength(3);
    expect(screen.getAllByTestId('icon-star-outline')).toHaveLength(2);
  });

  it('is read-only without onChange', async () => {
    await renderWithProviders(<Stars value={2} />);
    expect(screen.queryByLabelText('Ocena: 4 z 5')).toBeNull();
  });

  it('reports the tapped star', async () => {
    const onChange = jest.fn();
    await renderWithProviders(<Stars value={null} onChange={onChange} />);
    await fireEvent.press(screen.getByLabelText('Ocena: 4 z 5'));
    expect(onChange).toHaveBeenCalledWith(4);
  });

  it('clears the rating when the current star is tapped again', async () => {
    const onChange = jest.fn();
    await renderWithProviders(<Stars value={4} onChange={onChange} />);
    await fireEvent.press(screen.getByLabelText('Ocena: 4 z 5'));
    expect(onChange).toHaveBeenCalledWith(null);
  });
});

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

describe('Button', () => {
  it('calls onPress', async () => {
    const onPress = jest.fn();
    await renderWithProviders(<Button label="Zapisz" onPress={onPress} />);
    await fireEvent.press(screen.getByText('Zapisz'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('ignores presses while loading and hides the label', async () => {
    const onPress = jest.fn();
    await renderWithProviders(<Button label="Zapisz" onPress={onPress} loading />);
    expect(screen.queryByText('Zapisz')).toBeNull();
    await fireEvent.press(screen.getByRole('button'));
    expect(onPress).not.toHaveBeenCalled();
  });

  it('ignores presses when disabled', async () => {
    const onPress = jest.fn();
    await renderWithProviders(<Button label="Zapisz" onPress={onPress} disabled />);
    await fireEvent.press(screen.getByText('Zapisz'));
    expect(onPress).not.toHaveBeenCalled();
  });
});

describe('Field', () => {
  it('shows the label, the suffix and reports typing', async () => {
    const onChangeText = jest.fn();
    await renderWithProviders(<Field label="Waga" suffix="g" value="" onChangeText={onChangeText} placeholder="900" />);
    expect(screen.getByText('Waga')).toBeTruthy();
    expect(screen.getByText('g')).toBeTruthy();
    await fireEvent.changeText(screen.getByPlaceholderText('900'), '880');
    expect(onChangeText).toHaveBeenCalledWith('880');
  });

  it('can show a leading icon', async () => {
    await renderWithProviders(<Field label="E-mail" icon="mail-outline" value="" onChangeText={() => {}} />);
    expect(screen.getByTestId('icon-mail-outline')).toBeTruthy();
  });
});

describe('RatingLabel and Divider', () => {
  it('shows the icon next to the label', async () => {
    await renderWithProviders(<RatingLabel icon="baguette" label="Skórka" />);
    expect(screen.getByTestId('icon-baguette')).toBeTruthy();
    expect(screen.getByText('Skórka')).toBeTruthy();
  });

  it('renders a divider', async () => {
    await renderWithProviders(<Divider />);
    expect(screen.toJSON()).not.toBeNull();
  });
});
