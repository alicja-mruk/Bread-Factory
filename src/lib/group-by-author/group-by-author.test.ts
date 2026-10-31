import { groupByAuthor } from '@/lib/group-by-author';
import { makeBread } from '@/test/fixtures';

describe('groupByAuthor', () => {
  it('is empty without breads', () => {
    expect(groupByAuthor([])).toEqual([]);
  });

  it('groups breads of the same user and keeps their order', () => {
    const groups = groupByAuthor([
      makeBread({ id: '1', user_id: 'a', author: 'Ala' }),
      makeBread({ id: '2', user_id: 'b', author: 'Basia' }),
      makeBread({ id: '3', user_id: 'a', author: 'Ala' }),
    ]);

    expect(groups.map((g) => [g.userId, g.breads.map((b) => b.id)])).toEqual([
      ['a', ['1', '3']],
      ['b', ['2']],
    ]);
  });

  it('sorts by name and puts users without a name last', () => {
    const groups = groupByAuthor([
      makeBread({ id: '1', user_id: 'x', author: null }),
      makeBread({ id: '2', user_id: 'z', author: 'Zosia' }),
      makeBread({ id: '3', user_id: 'a', author: 'Ala' }),
    ]);

    expect(groups.map((g) => g.userId)).toEqual(['a', 'z', 'x']);
  });
});
