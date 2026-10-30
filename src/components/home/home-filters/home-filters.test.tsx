import { fireEvent, screen } from '@testing-library/react-native';

import { HomeFilters } from '@/components/home/home-filters';
import { DEFAULT_FILTERS } from '@/lib/bread-search';
import { renderWithProviders } from '@/test/render';

describe('HomeFilters', () => {
  it('toggles favourites', async () => {
    const onChange = jest.fn();
    await renderWithProviders(
      <HomeFilters filters={DEFAULT_FILTERS} tags={[]} onChange={onChange} />,
    );
    await fireEvent.press(screen.getByRole('button', { name: 'Ulubione' }));

    expect(onChange).toHaveBeenCalledWith({ favoritesOnly: true });
  });

  it.each([
    [null, 'holiday', { tag: 'holiday' }],
    ['holiday', 'holiday', { tag: null }],
  ])('tag %s then pressing %s', async (current, pressed, patch) => {
    const onChange = jest.fn();
    await renderWithProviders(
      <HomeFilters
        filters={{ ...DEFAULT_FILTERS, tag: current }}
        tags={['holiday']}
        onChange={onChange}
      />,
    );
    await fireEvent.press(screen.getByRole('button', { name: pressed }));

    expect(onChange).toHaveBeenCalledWith(patch);
  });

  it('hides the sort options until the sort button is pressed', async () => {
    await renderWithProviders(
      <HomeFilters filters={DEFAULT_FILTERS} tags={[]} onChange={jest.fn()} />,
    );

    expect(screen.queryByRole('button', { name: 'Najnowsze' })).toBeNull();
    await fireEvent.press(screen.getByRole('button', { name: 'Sortowanie' }));

    expect(screen.getByRole('button', { name: 'Najnowsze' })).toBeTruthy();
  });

  it('reports typed search text', async () => {
    const onChange = jest.fn();
    await renderWithProviders(
      <HomeFilters filters={DEFAULT_FILTERS} tags={[]} onChange={onChange} />,
    );
    await fireEvent.changeText(screen.getByPlaceholderText(/Szukaj/), 'żytni');

    expect(onChange).toHaveBeenCalledWith({ query: 'żytni' });
  });

  it('changes the sort order', async () => {
    const onChange = jest.fn();
    await renderWithProviders(
      <HomeFilters filters={DEFAULT_FILTERS} tags={[]} onChange={onChange} />,
    );
    await fireEvent.press(screen.getByRole('button', { name: 'Sortowanie' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Najwyżej oceniane' }));

    expect(onChange).toHaveBeenCalledWith({ sort: 'rating' });
  });
});
