import { screen } from '@testing-library/react-native';

import { RatingLabel } from '@/components/ui';
import { renderWithProviders } from '@/test/render';

describe('RatingLabel', () => {
  it('shows the icon next to the label', async () => {
    await renderWithProviders(<RatingLabel icon="baguette" label="Skórka" />);
    expect(screen.getByTestId('icon-baguette')).toBeTruthy();
    expect(screen.getByText('Skórka')).toBeTruthy();
  });
});
