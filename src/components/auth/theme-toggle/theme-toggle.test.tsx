import { fireEvent, screen } from '@testing-library/react-native';
import { Text } from 'react-native';

import { ThemeToggle } from '@/components/auth/theme-toggle';
import { useTheme } from '@/lib/theme';
import { renderWithProviders } from '@/test/render';

const Probe = () => {
  const { scheme, preference } = useTheme();

  return <Text testID="probe">{`${scheme}/${preference}`}</Text>;
};

describe('ThemeToggle', () => {
  it('offers the dark theme while the light one is active, and the other way round', async () => {
    await renderWithProviders(
      <>
        <ThemeToggle />
        <Probe />
      </>,
    );
    expect(screen.getByTestId('probe').props.children).toBe('light/system');
    await fireEvent.press(screen.getByLabelText('Włącz ciemny motyw'));
    expect(screen.getByTestId('probe').props.children).toBe('dark/dark');
    await fireEvent.press(screen.getByLabelText('Włącz jasny motyw'));
    expect(screen.getByTestId('probe').props.children).toBe('light/light');
  });

  it('shows a moon in the light theme and a sun in the dark one', async () => {
    await renderWithProviders(<ThemeToggle />);
    expect(screen.getByTestId('icon-moon-outline')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('Włącz ciemny motyw'));
    expect(screen.getByTestId('icon-sunny-outline')).toBeTruthy();
  });
});
