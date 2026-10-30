import { filterBreads } from '@/lib/bread-search';
import { makeBread } from '@/test/fixtures';

const rye = makeBread({ id: 'rye', title: 'Chleb żytni', flour: 'Żytnia typ 720', notes: null, starter: 'Zakwas żytni', ingredients: [] });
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
  it('returns everything for an empty or blank query', () => {
    expect(filterBreads(breads, '')).toEqual(breads);
    expect(filterBreads(breads, '   ')).toEqual(breads);
  });

  it('matches the title, ignoring case', () => {
    expect(filterBreads(breads, 'BAGIETKA')).toEqual([white]);
  });

  it('matches the flour', () => {
    expect(filterBreads(breads, 'typ 720')).toEqual([rye]);
  });

  it('matches notes, starter and ingredient names', () => {
    expect(filterBreads(breads, 'za mało')).toEqual([white]);
    expect(filterBreads(breads, 'zakwas')).toEqual([rye]);
    expect(filterBreads(breads, 'słód')).toEqual([white]);
  });

  it('trims the query', () => {
    expect(filterBreads(breads, '  bagietka ')).toEqual([white]);
  });

  it('returns nothing when nothing matches', () => {
    expect(filterBreads(breads, 'croissant')).toEqual([]);
  });
});
