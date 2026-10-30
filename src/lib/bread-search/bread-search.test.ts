import { DEFAULT_FILTERS, applyFilters, filterBreads } from '@/lib/bread-search';
import { makeBread } from '@/test/fixtures';

const rye = makeBread({
  id: 'rye',
  title: 'Chleb żytni',
  flour: 'Żytnia typ 720',
  notes: null,
  starter: 'Zakwas żytni',
  ingredients: [],
});
const white = makeBread({
  id: 'white',
  title: 'Bagietka',
  flour: 'Pszenna typ 550',
  notes: 'Za mało pary',
  starter: null,
  ingredients: [{ name: 'Słód', grams: 10, kind: 'other' }],
});
const breads = [rye, white];

describe('filterBreads', () => {
  it.each([
    ['an empty query', '', ['rye', 'white']],
    ['a blank query', '   ', ['rye', 'white']],
    ['the title, ignoring case', 'BAGIETKA', ['white']],
    ['the flour', 'typ 720', ['rye']],
    ['the notes', 'za mało', ['white']],
    ['the starter', 'zakwas', ['rye']],
    ['an ingredient name', 'słód', ['white']],
    ['a query with spaces around it', '  bagietka ', ['white']],
    ['nothing at all', 'croissant', []],
  ])('finds breads by %s', (_label, query, expectedIds) => {
    expect(filterBreads(breads, query).map((bread) => bread.id)).toEqual(expectedIds);
  });
});

describe('applyFilters', () => {
  const a = makeBread({
    id: 'a',
    title: 'Bułki',
    baked_on: '2026-10-01',
    rating: 3,
    favorite: true,
    tags: ['holiday'],
  });
  const b = makeBread({
    id: 'b',
    title: 'Chleb',
    baked_on: '2026-10-05',
    rating: 5,
    favorite: false,
    tags: [],
  });
  const c = makeBread({
    id: 'c',
    title: 'Agrest',
    baked_on: '2026-09-20',
    rating: null,
    favorite: true,
    tags: ['holiday', 'repeat'],
  });
  const ids = (list: ReturnType<typeof applyFilters>) => list.map((x) => x.id);

  it.each([
    ['newest first by default', {}, ['b', 'a', 'c']],
    ['best rated first', { sort: 'rating' as const }, ['b', 'a', 'c']],
    ['alphabetically', { sort: 'name' as const }, ['c', 'a', 'b']],
    ['only favourites', { favoritesOnly: true }, ['a', 'c']],
    ['one tag', { tag: 'repeat' }, ['c']],
    ['favourites with a tag', { favoritesOnly: true, tag: 'holiday' }, ['a', 'c']],
    ['a search query', { query: 'chleb' }, ['b']],
  ])('%s', (_label, patch, expected) => {
    expect(ids(applyFilters([a, b, c], { ...DEFAULT_FILTERS, ...patch }))).toEqual(expected);
  });

  it('does not reorder the input list', () => {
    const input = [a, b, c];
    applyFilters(input, DEFAULT_FILTERS);

    expect(ids(input)).toEqual(['a', 'b', 'c']);
  });
});
