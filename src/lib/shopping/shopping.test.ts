import { buildShoppingList } from '@/lib/shopping';

describe('buildShoppingList', () => {
  it('adds up the same ingredient across breads, ignoring case and spaces', () => {
    const list = buildShoppingList([
      {
        ingredients: [
          { name: 'Mąka', grams: 500 },
          { name: 'Sól', grams: 10 },
        ],
        batches: 1,
      },
      { ingredients: [{ name: ' mąka ', grams: 250 }], batches: 1 },
    ]);

    expect(list).toEqual([
      { name: 'Mąka', grams: 750 },
      { name: 'Sól', grams: 10 },
    ]);
  });

  it.each([
    [1, 500],
    [2, 1000],
    [3, 1500],
  ])('multiplies by %d batches', (batches, grams) => {
    expect(buildShoppingList([{ ingredients: [{ name: 'Mąka', grams: 500 }], batches }])).toEqual([
      { name: 'Mąka', grams },
    ]);
  });

  it('skips ingredients without a weight or a name', () => {
    expect(
      buildShoppingList([
        {
          ingredients: [
            { name: 'Ziarna', grams: null },
            { name: '  ', grams: 5 },
          ],
          batches: 1,
        },
      ]),
    ).toEqual([]);
  });

  it('puts the heaviest first', () => {
    const list = buildShoppingList([
      {
        ingredients: [
          { name: 'Sól', grams: 10 },
          { name: 'Woda', grams: 700 },
        ],
        batches: 1,
      },
    ]);

    expect(list.map((i) => i.name)).toEqual(['Woda', 'Sól']);
  });

  it('returns nothing for no breads', () => {
    expect(buildShoppingList([])).toEqual([]);
  });
});
