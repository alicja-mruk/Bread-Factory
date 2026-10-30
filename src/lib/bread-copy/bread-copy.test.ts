import { copyBreadInput } from '@/lib/bread-copy';
import { todayIso } from '@/lib/format';
import { makeBread } from '@/test/fixtures';

describe('copyBreadInput', () => {
  const bread = makeBread();

  it('keeps the recipe and the way it was made', () => {
    const copy = copyBreadInput(bread);
    expect(copy.title).toBe(bread.title);
    expect(copy.ingredients).toEqual(bread.ingredients);
    expect(copy.hydration_pct).toBe(bread.hydration_pct);
    expect(copy.bulk_hours).toBe(bread.bulk_hours);
    expect(copy.oven_temp_c).toBe(bread.oven_temp_c);
    expect(copy.process).toBe(bread.process);
  });

  it('starts a new bake: today, no result, no ratings, no notes', () => {
    const copy = copyBreadInput(bread);
    expect(copy.baked_on).toBe(todayIso());
    expect(copy.weight_g).toBeNull();
    expect(copy.internal_temp_c).toBeNull();
    expect(copy.notes).toBeNull();
  });

  it.each([
    'rating',
    'crumb_rating',
    'crust_rating',
    'flavor_rating',
    'spring_rating',
    'aroma_rating',
  ] as const)('clears %s', (field) => {
    expect(copyBreadInput(bread)[field]).toBeNull();
  });

  it('does not carry over the database fields or the photos', () => {
    const copy = copyBreadInput(bread) as Record<string, unknown>;
    for (const key of ['id', 'user_id', 'created_at', 'photos'])
      expect(copy).not.toHaveProperty(key);
  });

  it('can use scaled ingredients and a new dough weight', () => {
    const scaled = [{ name: 'Mąka', grams: 2000, kind: 'flour' as const }];
    const copy = copyBreadInput(bread, { ingredients: scaled, doughWeightG: 3000 });
    expect(copy.ingredients).toEqual(scaled);
    expect(copy.dough_weight_g).toBe(3000);
  });

  it('keeps the dough weight when none is given, and allows clearing it', () => {
    expect(copyBreadInput(bread).dough_weight_g).toBe(bread.dough_weight_g);
    expect(copyBreadInput(bread, { doughWeightG: null }).dough_weight_g).toBeNull();
  });
});
