import { filterBreads } from '@/lib/bread-search';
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
