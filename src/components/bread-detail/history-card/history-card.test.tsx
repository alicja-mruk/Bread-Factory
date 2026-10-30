import { fireEvent, screen } from '@testing-library/react-native';
import { router } from 'expo-router';

import { HistoryCard } from '@/components/bread-detail/history-card';
import { makeBread } from '@/test/fixtures';
import { renderWithProviders } from '@/test/render';

jest.mock('expo-router', () => ({ router: { push: jest.fn() } }));

const parent = makeBread({ id: 'p', title: 'Pierwsza wersja' });
const current = makeBread({ id: 'c', title: 'Druga wersja', parent_id: 'p' });
const child = makeBread({ id: 'k', title: 'Trzecia wersja', parent_id: 'c' });

describe('HistoryCard', () => {
  it('renders nothing without relatives', async () => {
    await renderWithProviders(
      <HistoryCard current={current} lineage={{ ancestors: [], children: [] }} />,
    );

    expect(screen.queryByText('Historia wypieków')).toBeNull();
  });

  it('lists earlier and later versions around the current one', async () => {
    await renderWithProviders(
      <HistoryCard current={current} lineage={{ ancestors: [parent], children: [child] }} />,
    );

    expect(screen.getByText('Pierwsza wersja')).toBeTruthy();
    expect(screen.getByText('Druga wersja')).toBeTruthy();
    expect(screen.getByText('Trzecia wersja')).toBeTruthy();
  });

  it('opens another version', async () => {
    await renderWithProviders(
      <HistoryCard current={current} lineage={{ ancestors: [parent], children: [] }} />,
    );
    await fireEvent.press(screen.getByRole('link', { name: 'Pierwsza wersja' }));

    expect(router.push).toHaveBeenCalledWith({ pathname: '/bread/[id]', params: { id: 'p' } });
  });
});
