import { fireEvent, screen } from '@testing-library/react-native';

import { QuickText, QuickValues } from '@/components/quick-values';
import { renderWithProviders } from '@/test/render';

describe('QuickValues', () => {
  it('shows each value with its unit', async () => {
    await renderWithProviders(
      <QuickValues values={[200, 220]} current="" onPick={() => {}} unit="°C" />,
    );
    expect(screen.getByText('200 °C')).toBeTruthy();
    expect(screen.getByText('220 °C')).toBeTruthy();
  });

  it('passes the tapped value as text', async () => {
    const onPick = jest.fn();
    await renderWithProviders(<QuickValues values={[200, 220]} current="" onPick={onPick} />);
    await fireEvent.press(screen.getByText('220'));
    expect(onPick).toHaveBeenCalledWith('220');
  });

  it('clears the field when the selected value is tapped again', async () => {
    const onPick = jest.fn();
    await renderWithProviders(<QuickValues values={[200, 220]} current="220" onPick={onPick} />);
    await fireEvent.press(screen.getByText('220'));
    expect(onPick).toHaveBeenCalledWith('');
  });
});

describe('QuickText', () => {
  it('reports the label of the tapped suggestion', async () => {
    const onPick = jest.fn();
    await renderWithProviders(
      <QuickText
        items={[{ key: 'a', label: 'Zakwas pszenny' }]}
        isUsed={() => false}
        onPick={onPick}
      />,
    );
    await fireEvent.press(screen.getByText('Zakwas pszenny'));
    expect(onPick).toHaveBeenCalledWith('Zakwas pszenny');
  });
});
