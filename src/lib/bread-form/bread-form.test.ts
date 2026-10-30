import {
  breadToForm,
  createEmptyForm,
  formToInput,
  ingredientRowsToFormula,
  ingredientRowsToIngredients,
  type IngredientRow,
} from '@/lib/bread-form';
import { todayIso } from '@/lib/format';
import { makeBread } from '@/test/fixtures';

const rows: IngredientRow[] = [
  { name: ' Mąka ', grams: '1000', kind: 'flour', kcal: '' },
  { name: 'Woda', grams: '720,5', kind: 'water', kcal: '' },
  { name: '   ', grams: '50', kind: 'other', kcal: '' },
  { name: 'Sól', grams: '', kind: 'salt', kcal: '' },
];

describe('createEmptyForm', () => {
  it("starts with today's date and nothing else filled in", () => {
    const form = createEmptyForm();
    expect(form.bakedOn).toBe(todayIso());
    expect(form.title).toBe('');
    expect(form.rating).toBeNull();
    expect(form.proofCold).toBe(false);
  });

  it('returns a new object each time', () => {
    expect(createEmptyForm()).not.toBe(createEmptyForm());
  });
});

describe('breadToForm', () => {
  it('turns numbers into the text the inputs show', () => {
    const { form } = breadToForm(makeBread());
    expect(form.oven).toBe('240');
    expect(form.hydration).toBe('72');
    expect(form.bulkHours).toBe('4');
    expect(form.rating).toBe(5);
    expect(form.proofCold).toBe(true);
  });

  it('turns missing values into empty strings', () => {
    const { form } = breadToForm(makeBread({ oven_temp_c: null, notes: null, flour: null }));
    expect(form.oven).toBe('');
    expect(form.notes).toBe('');
    expect(form.flour).toBe('');
  });

  it('keeps the saved ingredient kind', () => {
    const { ingredients } = breadToForm(makeBread());
    expect(ingredients.map((i) => i.kind)).toEqual(['flour', 'water', 'salt']);
    expect(ingredients[0].grams).toBe('1000');
  });

  it('guesses the kind for breads saved before kinds existed', () => {
    const { ingredients } = breadToForm(
      makeBread({
        ingredients: [
          { name: 'Mąka żytnia', grams: 500 },
          { name: 'Woda', grams: 350 },
          { name: 'Miód', grams: 20 },
        ],
      }),
    );
    expect(ingredients.map((i) => i.kind)).toEqual(['flour', 'water', 'other']);
  });
});

describe('ingredient rows', () => {
  it('are saved without blank rows, with trimmed names and parsed grams', () => {
    expect(ingredientRowsToIngredients(rows)).toEqual([
      { name: 'Mąka', grams: 1000, kind: 'flour' },
      { name: 'Woda', grams: 720.5, kind: 'water' },
      { name: 'Sól', grams: null, kind: 'salt' },
    ]);
  });

  it('are given to the calculator exactly as typed', () => {
    expect(ingredientRowsToFormula(rows)).toHaveLength(4);
  });
});

describe('calories in the ingredient rows', () => {
  it('stores a typed value with the ingredient, and nothing when none was typed', () => {
    const saved = ingredientRowsToIngredients([
      { name: 'Pomidorki', grams: '60', kind: 'other', kcal: '258' },
      { name: 'Mąka', grams: '500', kind: 'flour', kcal: '' },
    ]);
    expect(saved[0]).toEqual({ name: 'Pomidorki', grams: 60, kind: 'other', kcal_per_100g: 258 });
    expect(saved[1]).not.toHaveProperty('kcal_per_100g');
  });

  it('accepts a decimal comma', () => {
    const [saved] = ingredientRowsToIngredients([
      { name: 'Miód', grams: '50', kind: 'other', kcal: '304,5' },
    ]);
    expect(saved.kcal_per_100g).toBe(304.5);
  });

  it('shows a saved value in the form again', () => {
    const { ingredients } = breadToForm(
      makeBread({ ingredients: [{ name: 'Pomidorki', grams: 60, kcal_per_100g: 258 }] }),
    );
    expect(ingredients[0].kcal).toBe('258');
  });

  it('gives the calculator the typed value, or null', () => {
    const [typed, empty] = ingredientRowsToFormula([
      { name: 'Miód', grams: '50', kind: 'other', kcal: '300' },
      { name: 'Mąka', grams: '500', kind: 'flour', kcal: '' },
    ]);
    expect(typed.kcal_per_100g).toBe(300);
    expect(empty.kcal_per_100g).toBeNull();
  });
});

describe('formToInput', () => {
  const { form, ingredients } = breadToForm(makeBread());

  it('round-trips a saved bread', () => {
    const bread = makeBread();
    const input = formToInput(form, ingredients, null);
    const { photos, id, user_id, created_at, parent_id, favorite, ...stored } = bread;
    void photos;
    void id;
    void user_id;
    void created_at;
    void parent_id;
    void favorite;
    expect(input).toEqual(stored);
  });

  it.each([
    ['uses the calculated hydration when none is typed', '', 70, 70],
    ['prefers a typed hydration over the calculated one', '75', 70, 75],
    ['keeps a typed hydration when nothing could be calculated', '68', null, 68],
    ['stores no hydration when nothing is known', '', null, null],
  ])('%s', (_label, typed, computed, expected) => {
    expect(formToInput({ ...form, hydration: typed }, ingredients, computed).hydration_pct).toBe(
      expected,
    );
  });

  it('trims the title', () => {
    expect(formToInput({ ...form, title: '  Żytni  ' }, ingredients, null).title).toBe('Żytni');
  });

  it.each([
    ['notes', 'notes', '  '],
    ['process', 'process', ''],
    ['flour', 'flour', ' '],
  ] as const)('stores blank %s as null', (field, key, blank) => {
    const input = formToInput({ ...form, [field]: blank }, ingredients, null);
    expect(input[key]).toBeNull();
  });

  it('accepts decimal commas in numbers', () => {
    const input = formToInput({ ...form, bulkHours: '4,5' }, ingredients, null);
    expect(input.bulk_hours).toBe(4.5);
  });
});
