import { breadsToCsv, recipeCardHtml } from '@/lib/export';
import { makeBread } from '@/test/fixtures';

describe('breadsToCsv', () => {
  it('writes a header and one row per bread', () => {
    const lines = breadsToCsv([makeBread(), makeBread({ id: 'b2' })]).split('\n');

    expect(lines).toHaveLength(3);
    expect(lines[0].startsWith('date,title,type')).toBe(true);
  });

  it.each([
    ['Chleb, wiejski', '"Chleb, wiejski"'],
    ['Chleb "babci"', '"Chleb ""babci"""'],
    ['Zwykły', 'Zwykły'],
  ])('escapes title %s', (title, expected) => {
    const row = breadsToCsv([makeBread({ title })]).split('\n')[1];

    expect(row.split(',').slice(1).join(',')).toContain(expected);
  });

  it('leaves empty cells for missing values', () => {
    const row = breadsToCsv([makeBread({ hydration_pct: null })]).split('\n')[1];

    expect(row).toContain(',,');
  });
});

describe('recipeCardHtml', () => {
  it('contains the title, ingredients and escapes html', () => {
    const html = recipeCardHtml(makeBread({ title: '<b>Chleb</b>', notes: 'a & b' }));

    expect(html).toContain('&lt;b&gt;Chleb&lt;/b&gt;');
    expect(html).toContain('a &amp; b');
    expect(html).toContain('Mąka');
    expect(html).not.toContain('<b>Chleb');
  });

  it('uses the bread title as the document title', () => {
    expect(recipeCardHtml(makeBread({ title: 'Chleb wiejski' }))).toContain(
      '<title>Chleb wiejski</title>',
    );
  });

  it('includes every photo', () => {
    const photo = (id: string) => ({
      id,
      bread_id: 'b',
      path: id,
      position: 0,
      kind: null,
      url: `https://x/${id}.jpg`,
    });
    const html = recipeCardHtml(makeBread({ photos: [photo('a'), photo('b'), photo('c')] }));

    expect(html.match(/<img /g)).toHaveLength(3);
    expect(recipeCardHtml(makeBread({ photos: [] }))).not.toContain('<img');
  });
});
