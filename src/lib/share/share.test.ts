import { buildCaption, fileNameFor, posterContent, posterFacts } from '@/lib/share';
import { makeBread } from '@/test/fixtures';

jest.mock('expo-file-system', () => ({ File: class {}, Paths: {} }));
jest.mock('expo-media-library', () => ({}));
jest.mock('expo-sharing', () => ({}));

const bread = makeBread({
  hydration_pct: 72,
  weight_g: 900,
  starter: null,
  ingredients: [
    { name: 'Mąka', grams: 1000, kind: 'flour' },
    { name: 'Sól', grams: null, kind: 'salt' },
  ],
});

describe('buildCaption', () => {
  it('starts with the title and has no emoji', () => {
    const lines = buildCaption(bread).split('\n');
    expect(lines[0]).toBe('Chleb wiejski');
    expect(buildCaption(bread)).not.toMatch(/[\u{1F300}-\u{1FAFF}]/u);
  });

  it('lists the key facts in Polish', () => {
    const caption = buildCaption(bread);
    expect(caption).toContain('Na zakwasie');
    expect(caption).toContain('Mąka: Pszenna typ 650');
    expect(caption).toContain('Waga: 900 g');
    expect(caption).toContain('Nawodnienie: 72%');
    expect(caption).toContain('Pieczenie: 45 min w 240 °C');
  });

  it('lists ingredients, with grams only when known', () => {
    const caption = buildCaption(bread);
    expect(caption).toContain('- Mąka – 1000 g');
    expect(caption).toMatch(/^- Sól$/m);
  });

  it('ends with the notes', () => {
    expect(buildCaption(bread).endsWith('Dobry przyrost.')).toBe(true);
  });

  it('skips facts that are not set', () => {
    const caption = buildCaption({
      ...bread,
      flour: null,
      weight_g: null,
      hydration_pct: null,
      oven_temp_c: null,
      ingredients: [],
      notes: null,
    });
    expect(caption).toBe('Chleb wiejski\nNa zakwasie');
  });
});

describe('poster', () => {
  it('lists the weight and the calories per 100 g', () => {
    expect(posterFacts(bread)).toEqual(['900 g', '404 kcal / 100 g']);
  });

  it('skips facts that are not set', () => {
    expect(posterFacts({ ...bread, weight_g: null, ingredients: [] })).toEqual([]);
  });

  it('joins the facts and formats the baking date', () => {
    const content = posterContent({ ...bread, baked_on: '2026-03-05' });

    expect(content.title).toBe('Chleb wiejski');
    expect(content.facts).toBe('900 g · 404 kcal / 100 g');
    expect(content.date).toBe('5 mar 2026');
  });
});

describe('fileNameFor', () => {
  it.each([
    ['Żytni razowy 100%', 'zytni-razowy-100-2026-10-23.jpg'],
    ['Chleb łódzki', 'chleb-lodzki-2026-10-23.jpg'],
    ['Pszenny wiejski', 'pszenny-wiejski-2026-10-23.jpg'],
    ['???', 'bread-2026-10-23.jpg'],
  ])('slugs %s', (title, expected) => {
    expect(fileNameFor({ ...bread, title, baked_on: '2026-10-23' })).toBe(expected);
  });
});
