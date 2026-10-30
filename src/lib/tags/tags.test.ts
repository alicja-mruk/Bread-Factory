import { addTag, allTags, removeTag } from '@/lib/tags';

describe('addTag', () => {
  it.each([
    [[], '  festive ', ['festive']],
    [['festive'], 'Festive', ['festive']],
    [['a'], '', ['a']],
    [['a'], '   ', ['a']],
    [['a'], 'two  words', ['a', 'two words']],
  ])('adds %j + %j', (tags, value, expected) => {
    expect(addTag(tags, value)).toEqual(expected);
  });

  it('cuts overly long tags', () => {
    expect(addTag([], 'x'.repeat(40))[0]).toHaveLength(24);
  });
});

describe('removeTag', () => {
  it('removes only the given tag', () => {
    expect(removeTag(['a', 'b'], 'a')).toEqual(['b']);
  });
});

describe('allTags', () => {
  it('merges lists without duplicates, sorted', () => {
    expect(
      allTags([
        ['b', 'a'],
        ['a', 'c'],
      ]),
    ).toEqual(['a', 'b', 'c']);
  });
});
