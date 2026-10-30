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
  { name: ' Mąka ', grams: '1000', kind: 'flour' },
  { name: 'Woda', grams: '720,5', kind: 'water' },
  { name: '   ', grams: '50', kind: 'other' },
  { name: 'Sól', grams: '', kind: 'salt' },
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

describe('formToInput', () => {
  const { form, ingredients } = breadToForm(makeBread());

  it('round-trips a saved bread', () => {
    const bread = makeBread();
    const input = formToInput(form, ingredients, null);
    const { photos, id, user_id, created_at, ...stored } = bread;
    void photos; void id; void user_id; void created_at;
    expect(input).toEqual(stored);
  });

  it('uses the calculated hydration when none is typed', () => {
    const input = formToInput({ ...form, hydration: '' }, ingredients, 70);
    expect(input.hydration_pct).toBe(70);
  });

  it('prefers a typed hydration over the calculated one', () => {
    const input = formToInput({ ...form, hydration: '75' }, ingredients, 70);
    expect(input.hydration_pct).toBe(75);
  });

  it('stores empty text fields as null and trims the title', () => {
    const input = formToInput({ ...form, title: '  Żytni  ', notes: '  ', process: '', flour: ' ' }, ingredients, null);
    expect(input.title).toBe('Żytni');
    expect(input.notes).toBeNull();
    expect(input.process).toBeNull();
    expect(input.flour).toBeNull();
  });

  it('accepts decimal commas in numbers', () => {
    const input = formToInput({ ...form, bulkHours: '4,5' }, ingredients, null);
    expect(input.bulk_hours).toBe(4.5);
  });
});
