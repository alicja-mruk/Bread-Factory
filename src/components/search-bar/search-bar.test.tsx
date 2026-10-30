import { fireEvent, screen } from '@testing-library/react-native';

import { SearchBar } from '@/components/search-bar';
import { renderWithProviders } from '@/test/render';

describe('SearchBar', () => {
  it('reports what is typed', async () => {
    const onChangeText = jest.fn();
    await renderWithProviders(
      <SearchBar value="" onChangeText={onChangeText} placeholder="Szukaj" />,
    );
    await fireEvent.changeText(screen.getByPlaceholderText('Szukaj'), 'żytni');
    expect(onChangeText).toHaveBeenCalledWith('żytni');
  });

  it('has no clear button while empty', async () => {
    await renderWithProviders(<SearchBar value="" onChangeText={() => {}} placeholder="Szukaj" />);
    expect(screen.queryByLabelText('Wyczyść wyszukiwanie')).toBeNull();
  });

  it('clears the text with the clear button', async () => {
    const onChangeText = jest.fn();
    await renderWithProviders(
      <SearchBar value="żytni" onChangeText={onChangeText} placeholder="Szukaj" />,
    );
    await fireEvent.press(screen.getByLabelText('Wyczyść wyszukiwanie'));
    expect(onChangeText).toHaveBeenCalledWith('');
  });
});
