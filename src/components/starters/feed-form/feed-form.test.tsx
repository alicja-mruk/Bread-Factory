import { fireEvent, screen } from '@testing-library/react-native';

import { FeedForm } from '@/components/starters/feed-form';
import { useFeedback } from '@/lib/feedback';
import { addFeeding } from '@/lib/starters/api';
import { renderWithProviders } from '@/test/render';

jest.mock('@/lib/starters/api', () => ({ addFeeding: jest.fn(() => Promise.resolve()) }));

describe('FeedForm', () => {
  it('shows how much flour and water to add for the ratio', async () => {
    await renderWithProviders(<FeedForm starterId="s" onFed={jest.fn()} />);

    expect(screen.getByText('Dodaj 20 g mąki i 20 g wody.')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: '1:5:5' }));

    expect(screen.getByText('Dodaj 100 g mąki i 100 g wody.')).toBeTruthy();
  });

  it('logs the feeding and reports it', async () => {
    const onFed = jest.fn();
    await renderWithProviders(<FeedForm starterId="s" onFed={onFed} />);
    await fireEvent.press(screen.getByRole('button', { name: 'Zapisz karmienie' }));

    expect(addFeeding).toHaveBeenCalledWith('s', {
      starter_g: 20,
      flour_g: 20,
      water_g: 20,
      note: null,
    });
    expect(onFed).toHaveBeenCalled();
    expect(useFeedback.getState().toasts[0]).toMatchObject({
      title: 'Zakwas nakarmiony',
      message: '20 g zakwasu + 20 g mąki + 20 g wody',
    });
  });
});
