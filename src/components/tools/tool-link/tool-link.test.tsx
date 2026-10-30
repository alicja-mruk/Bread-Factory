import { fireEvent, screen } from '@testing-library/react-native';
import { router } from 'expo-router';

import { ToolLink } from '@/components/tools/tool-link';
import { renderWithProviders } from '@/test/render';

jest.mock('expo-router', () => ({ router: { push: jest.fn() } }));

describe('ToolLink', () => {
  it('shows the title and help and navigates on press', async () => {
    await renderWithProviders(
      <ToolLink href="/stats" icon="chart-bar" title="Statystyki" help="Pomoc" />,
    );

    expect(screen.getByText('Pomoc')).toBeTruthy();
    await fireEvent.press(screen.getByRole('link', { name: 'Statystyki' }));

    expect(router.push).toHaveBeenCalledWith('/stats');
  });
});
