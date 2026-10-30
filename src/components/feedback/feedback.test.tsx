import { act, fireEvent, screen } from '@testing-library/react-native';

import { FeedbackHost } from '@/components/feedback';
import { confirm, notify, useFeedback } from '@/lib/feedback';
import { renderWithProviders } from '@/test/render';

beforeEach(() => {
  useFeedback.setState({ toasts: [], dialog: null });
});

describe('toasts', () => {
  it('shows a notification with its message', async () => {
    await renderWithProviders(<FeedbackHost />);
    await act(async () => notify('Nie udało się zalogować', 'Nieprawidłowy e-mail lub hasło'));
    expect(screen.getByText('Nie udało się zalogować')).toBeTruthy();
    expect(screen.getByText('Nieprawidłowy e-mail lub hasło')).toBeTruthy();
  });

  it('uses an icon for the kind of notification', async () => {
    await renderWithProviders(<FeedbackHost />);
    await act(async () => notify('Błąd'));
    expect(screen.getByTestId('icon-alert-circle')).toBeTruthy();
    await act(async () => notify('Zapisano', undefined, 'success'));
    expect(screen.getByTestId('icon-checkmark-circle')).toBeTruthy();
  });

  it('is dismissed when tapped', async () => {
    await renderWithProviders(<FeedbackHost />);
    await act(async () => notify('Do usunięcia'));
    await fireEvent.press(screen.getByText('Do usunięcia'));
    expect(screen.queryByText('Do usunięcia')).toBeNull();
  });

  it('keeps at most three toasts on screen', async () => {
    await renderWithProviders(<FeedbackHost />);
    await act(async () => {
      for (const n of [1, 2, 3, 4]) notify(`Komunikat ${n}`);
    });
    expect(screen.queryByText('Komunikat 1')).toBeNull();
    expect(screen.getByText('Komunikat 4')).toBeTruthy();
  });

  it('disappears on its own after a while', async () => {
    jest.useFakeTimers();
    try {
      await renderWithProviders(<FeedbackHost />);
      await act(async () => notify('Chwilowy', undefined, 'success'));
      expect(screen.getByText('Chwilowy')).toBeTruthy();
      await act(async () => {
        jest.advanceTimersByTime(3500);
      });
      expect(screen.queryByText('Chwilowy')).toBeNull();
    } finally {
      jest.useRealTimers();
    }
  });
});

describe('confirm dialog', () => {
  it('resolves true when confirmed', async () => {
    await renderWithProviders(<FeedbackHost />);
    let answer: Promise<boolean> = Promise.resolve(false);
    await act(async () => {
      answer = confirm('Usunąć chleb?', 'Tego nie można cofnąć.', 'Usuń');
    });
    expect(screen.getByText('Usunąć chleb?')).toBeTruthy();
    await fireEvent.press(screen.getByText('Usuń'));
    await expect(answer).resolves.toBe(true);
  });

  it('resolves false when cancelled', async () => {
    await renderWithProviders(<FeedbackHost />);
    let answer: Promise<boolean> = Promise.resolve(true);
    await act(async () => {
      answer = confirm('Usunąć chleb?', 'Tego nie można cofnąć.', 'Usuń');
    });
    await fireEvent.press(screen.getByText('Anuluj'));
    await expect(answer).resolves.toBe(false);
  });

  it('treats a dialog that is replaced by another one as cancelled', async () => {
    await renderWithProviders(<FeedbackHost />);
    let first: Promise<boolean> = Promise.resolve(true);
    await act(async () => {
      first = confirm('Pierwszy', 'a');
      void confirm('Drugi', 'b');
    });
    await expect(first).resolves.toBe(false);
    expect(screen.getByText('Drugi')).toBeTruthy();
  });
});
