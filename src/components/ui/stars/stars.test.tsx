import { fireEvent, screen } from '@testing-library/react-native';

import { Stars } from '@/components/ui';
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
