import { screen } from '@testing-library/react-native';

import { Divider } from '@/components/ui';
import { renderWithProviders } from '@/test/render';

describe('Divider', () => {
  it('renders a divider', async () => {
    await renderWithProviders(<Divider />);
    expect(screen.toJSON()).not.toBeNull();
  });
});
