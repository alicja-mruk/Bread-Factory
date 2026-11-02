import { QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook } from '@testing-library/react-native';
import type { ReactNode } from 'react';

import { useSetFavorite } from '@/api/breads';
import { setFavorite } from '@/lib/breads';
import { createQueryClient, queryKeys } from '@/api/query';
import { makeBread } from '@/test/fixtures';

jest.mock('@/lib/breads', () => ({
  setFavorite: jest.fn(),
  saveBread: jest.fn(),
  deleteBread: jest.fn(),
}));
jest.mock('@/lib/starters/api', () => ({}));

const setup = async () => {
  const client = createQueryClient();
  client.setQueryData(queryKeys.bread('bread-1'), makeBread({ favorite: false }));
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );

  const { result } = await renderHook(() => useSetFavorite(), { wrapper });

  return { client, result };
};

const favoriteIn = (client: ReturnType<typeof createQueryClient>) =>
  client.getQueryData<{ favorite: boolean }>(queryKeys.bread('bread-1'))?.favorite;

describe('useSetFavorite', () => {
  beforeEach(() => jest.clearAllMocks());

  it('updates the cached bread right away and calls the API', async () => {
    let finish: () => void = () => {};
    (setFavorite as jest.Mock).mockReturnValue(new Promise<void>((resolve) => (finish = resolve)));
    const { client, result } = await setup();

    let pending: Promise<unknown> = Promise.resolve();
    await act(async () => {
      pending = result.current({ id: 'bread-1', favorite: true });
    });

    expect(favoriteIn(client)).toBe(true);
    expect(setFavorite).toHaveBeenCalledWith('bread-1', true);
    await act(async () => {
      finish();
      await pending;
    });
  });

  it('puts the old value back when the API fails', async () => {
    (setFavorite as jest.Mock).mockRejectedValue(new Error('offline'));
    const { client, result } = await setup();

    await act(async () => {
      await result.current({ id: 'bread-1', favorite: true }).catch(() => {});
    });

    expect(favoriteIn(client)).toBe(false);
  });
});
