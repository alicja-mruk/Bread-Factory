import { fireEvent, screen } from '@testing-library/react-native';

import { SegmentedControl } from '@/components/auth/segmented-control';
import { renderWithProviders } from '@/test/render';

const options = [
  { value: 'in', label: 'Zaloguj się' },
  { value: 'up', label: 'Załóż konto' },
] as const;

describe('SegmentedControl', () => {
  it('marks the current option as selected', async () => {
    await renderWithProviders(
      <SegmentedControl options={options} value="in" onChange={() => {}} />,
    );
    const [first, second] = screen.getAllByRole('tab');
    expect(first.props.accessibilityState).toEqual({ selected: true });
    expect(second.props.accessibilityState).toEqual({ selected: false });
  });

  it('reports the pressed option', async () => {
    const onChange = jest.fn();
    await renderWithProviders(
      <SegmentedControl options={options} value="in" onChange={onChange} />,
    );
    await fireEvent.press(screen.getByText('Załóż konto'));
    expect(onChange).toHaveBeenCalledWith('up');
  });
});
