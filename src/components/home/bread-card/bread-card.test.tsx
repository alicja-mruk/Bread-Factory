import { fireEvent, screen } from '@testing-library/react-native';
import { router } from 'expo-router';

import { BreadCard } from '@/components/home/bread-card';
import { makeBread } from '@/test/fixtures';
import { renderWithProviders } from '@/test/render';

jest.mock('expo-router', () => ({ router: { push: jest.fn() } }));
jest.mock('expo-image', () => ({ Image: () => null }));

describe('BreadCard', () => {
  it('shows the name, date and weight', async () => {
    await renderWithProviders(
      <BreadCard bread={makeBread({ title: 'Chleb wiejski', weight_g: 880 })} width={160} />,
    );
    expect(screen.getByText('Chleb wiejski')).toBeTruthy();
    expect(screen.getByText(/30 paź 2026 · 880 g/)).toBeTruthy();
  });

  it('shows a bread icon when there is no photo', async () => {
    await renderWithProviders(<BreadCard bread={makeBread({ photos: [] })} width={160} />);
    expect(screen.getByTestId('icon-bread-slice')).toBeTruthy();
  });

  it('shows how many photos there are when there is more than one', async () => {
    const photo = (n: number) => ({
      id: `p${n}`,
      bread_id: 'bread-1',
      path: `p${n}.jpg`,
      position: n,
      kind: null,
      url: `https://x/p${n}.jpg`,
    });
    await renderWithProviders(
      <BreadCard bread={makeBread({ photos: [photo(0), photo(1), photo(2)] })} width={160} />,
    );
    expect(screen.getByText('3')).toBeTruthy();
  });

  it('opens the bread when pressed', async () => {
    await renderWithProviders(<BreadCard bread={makeBread({ id: 'abc' })} width={160} />);
    await fireEvent.press(screen.getByText('Chleb wiejski'));
    expect(router.push).toHaveBeenCalledWith({
      pathname: '/bread/[id]',
      params: { id: 'abc' },
    });
  });

  it('shows the calories per 100 g', async () => {
    await renderWithProviders(<BreadCard bread={makeBread()} width={160} />);
    expect(screen.getByText('238 kcal / 100 g')).toBeTruthy();
    expect(screen.getByTestId('icon-lightning-bolt-outline')).toBeTruthy();
  });

  it('shows no calories when the bread has no ingredients', async () => {
    await renderWithProviders(<BreadCard bread={makeBread({ ingredients: [] })} width={160} />);
    expect(screen.queryByText(/kcal/)).toBeNull();
  });
});
