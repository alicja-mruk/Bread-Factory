import { buildCaption } from '@/lib/share';
import { makeBread } from '@/test/fixtures';

// The sharing modules need native code; only the caption builder is under test here.
jest.mock('expo-file-system', () => ({ File: class {}, Paths: {} }));
jest.mock('expo-mail-composer', () => ({}));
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
    const caption = buildCaption({ ...bread, flour: null, weight_g: null, hydration_pct: null, oven_temp_c: null, ingredients: [], notes: null });
    expect(caption).toBe('Chleb wiejski\nNa zakwasie');
  });
});
