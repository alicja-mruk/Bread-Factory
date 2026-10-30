import { screen } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';

import { StableText } from '@/components/auth/stable-text';
import { renderWithProviders } from '@/test/render';

const texts = ['Krótki', 'Znacznie dłuższy tekst, który zawija się w dwóch liniach'];

describe('StableText', () => {
  it('shows the active text', async () => {
    await renderWithProviders(<StableText texts={texts} active={0} />);
    expect(screen.getByText('Krótki')).toBeTruthy();
  });

  it('switches to the other text', async () => {
    await renderWithProviders(<StableText texts={texts} active={1} />);
    expect(screen.getAllByText(texts[1]).length).toBeGreaterThan(0);
    expect(screen.queryByText('Krótki')).toBeNull();
  });

  it('always keeps an invisible copy of the longest text to reserve its height', async () => {
    await renderWithProviders(<StableText texts={texts} active={0} />);
    const hidden = screen.getByText(texts[1], { includeHiddenElements: true });
    expect(StyleSheet.flatten(hidden.props.style).opacity).toBe(0);
  });
});
