import { fireEvent, screen } from '@testing-library/react-native';

import { DateField } from '@/components/date-field';
import { todayIso } from '@/lib/format';
import { renderWithProviders } from '@/test/render';

const setup = async (value = '2026-10-30') => {
  const onChange = jest.fn();
  await renderWithProviders(<DateField label="Data wypieku" value={value} onChange={onChange} />);

  return { onChange };
};

const openCalendar = () => fireEvent.press(screen.getByLabelText(/^Data wypieku:/));

describe('DateField', () => {
  it('shows the chosen date, formatted in Polish', async () => {
    await setup();
    expect(screen.getByText(/30 paź 2026/)).toBeTruthy();
  });

  it('keeps the calendar closed until the field is pressed', async () => {
    await setup();
    expect(screen.queryByText('Dziś')).toBeNull();
    await openCalendar();
    expect(screen.getByText('Dziś')).toBeTruthy();
  });

  it('opens on the month of the chosen date', async () => {
    await setup();
    await openCalendar();
    expect(screen.getByText(/Październik 2026/i)).toBeTruthy();
  });

  it('moves between months and years', async () => {
    await setup();
    await openCalendar();
    await fireEvent.press(screen.getByLabelText('Następny miesiąc'));
    expect(screen.getByText(/Listopad 2026/i)).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('Poprzedni rok'));
    expect(screen.getByText(/Listopad 2025/i)).toBeTruthy();
  });

  it('picks a day and closes', async () => {
    const { onChange } = await setup();
    await openCalendar();
    await fireEvent.press(screen.getByLabelText(/^15 paź 2026$/));
    expect(onChange).toHaveBeenCalledWith('2026-10-15');
    expect(screen.queryByText('Dziś')).toBeNull();
  });

  it('picks the day in the month that was navigated to', async () => {
    const { onChange } = await setup();
    await openCalendar();
    await fireEvent.press(screen.getByLabelText('Poprzedni miesiąc'));
    await fireEvent.press(screen.getByLabelText(/^1 wrz 2026$/));
    expect(onChange).toHaveBeenCalledWith('2026-09-01');
  });

  it("jumps to today with the 'Dziś' button", async () => {
    const { onChange } = await setup('2020-01-15');
    await openCalendar();
    await fireEvent.press(screen.getByText('Dziś'));
    expect(onChange).toHaveBeenCalledWith(todayIso());
  });

  it('closes without changing anything on cancel', async () => {
    const { onChange } = await setup();
    await openCalendar();
    await fireEvent.press(screen.getByText('Anuluj'));
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.queryByText('Dziś')).toBeNull();
  });

  it('marks the chosen day as selected', async () => {
    await setup();
    await openCalendar();
    expect(screen.getByLabelText(/^30 paź 2026$/).props.accessibilityState).toEqual({
      selected: true,
    });
    expect(screen.getByLabelText(/^29 paź 2026$/).props.accessibilityState).toEqual({
      selected: false,
    });
  });
});
