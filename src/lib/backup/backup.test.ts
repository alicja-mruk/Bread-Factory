import { breadsToJson, parseBreadsJson } from '@/lib/backup';
import { makeBread } from '@/test/fixtures';

describe('breadsToJson', () => {
  it('leaves out identifiers, photos and ownership', () => {
    const json = JSON.parse(breadsToJson([makeBread({ author: 'Ala' })]));
    const bread = json.breads[0];

    expect(json.app).toBe('chlebek');
    for (const key of ['id', 'user_id', 'created_at', 'photos', 'author', 'parent_id', 'favorite'])
      expect(bread).not.toHaveProperty(key);
    expect(bread.title).toBe('Chleb wiejski');
  });
});

describe('parseBreadsJson', () => {
  it('round-trips a bread', () => {
    const original = makeBread({ tags: ['pszenny'] });
    const parsed = parseBreadsJson(breadsToJson([original]));

    expect(parsed?.skipped).toBe(0);
    expect(parsed?.breads[0]).toMatchObject({
      title: original.title,
      baked_on: original.baked_on,
      hydration_pct: 72,
      steam: true,
      ingredients: original.ingredients,
      tags: ['pszenny'],
    });
  });

  it('never imports as shared', () => {
    const parsed = parseBreadsJson(breadsToJson([makeBread({ shared: true })]));

    expect(parsed?.breads[0].shared).toBe(false);
  });

  it('accepts a bare array and fills missing fields', () => {
    const parsed = parseBreadsJson(JSON.stringify([{ title: 'Prosty', baked_on: '2026-01-02' }]));

    expect(parsed?.breads[0]).toMatchObject({
      title: 'Prosty',
      rating: null,
      ingredients: [],
      steam: false,
      tags: [],
    });
  });

  it('skips entries without a title or a valid date', () => {
    const parsed = parseBreadsJson(
      JSON.stringify({
        breads: [
          { title: 'Dobry', baked_on: '2026-01-02' },
          { title: '', baked_on: '2026-01-02' },
          { title: 'Bez daty' },
          { title: 'Zła data', baked_on: 'wczoraj' },
          'tekst',
        ],
      }),
    );

    expect(parsed?.breads).toHaveLength(1);
    expect(parsed?.skipped).toBe(4);
  });

  it('drops values of the wrong type instead of storing them', () => {
    const parsed = parseBreadsJson(
      JSON.stringify([{ title: 'X', baked_on: '2026-01-02', rating: 'five', steam: 'yes' }]),
    );

    expect(parsed?.breads[0]).toMatchObject({ rating: null, steam: false });
  });

  it.each([['nie json'], ['{"foo":1}'], ['42'], ['']])('rejects %j', (text) => {
    expect(parseBreadsJson(text)).toBeNull();
  });
});
