import { translate } from '@/i18n';
import { buildFactGroups, type Fact } from '@/lib/bread-facts';
import { makeBread } from '@/test/fixtures';

const t = (key: Parameters<typeof translate>[1], params?: Record<string, string | number>) =>
  translate('pl', key, params);
const byLabel = (facts: Fact[]) => Object.fromEntries(facts.map((f) => [f.label, f.value]));

describe('buildFactGroups', () => {
  const groups = buildFactGroups(makeBread(), t, 'pl-PL');

  it('describes the bread in the overview', () => {
    const overview = byLabel(groups.overview);
    expect(overview['Rodzaj']).toBe('Na zakwasie');
    expect(overview['Mąka']).toBe('Pszenna typ 650');
    expect(overview['Zaczyn']).toBe('20 % · Zakwas żytni');
  });

  it('summarises fermentation, joining time and temperature', () => {
    const fermentation = byLabel(groups.fermentation);
    expect(fermentation['Temp. ciasta']).toBe('25 °C');
    expect(fermentation['Autoliza']).toBe('30 min');
    expect(fermentation['Fermentacja główna']).toBe('4 godz. · 24 °C');
    expect(fermentation['Liczba złożeń']).toBe('3');
    expect(fermentation['Garowanie']).toBe('12 godz. · w lodówce');
  });

  it('summarises baking and calculates the bake loss', () => {
    const baking = byLabel(groups.baking);
    expect(baking['Sposób pieczenia']).toBe('Garnek żeliwny');
    expect(baking['Para']).toBe('tak');
    expect(baking['Waga ciasta']).toBe('1000 g');
    expect(baking['Waga bochenka']).toBe('880 g');
    expect(baking['Ubytek wypiekowy']).toBe('12 %');
  });

  it('gives every row an icon', () => {
    for (const fact of [...groups.overview, ...groups.fermentation, ...groups.baking]) {
      expect([fact.label, fact.icon.length > 0]).toEqual([fact.label, true]);
    }
  });

  it('shows the key figures as highlights, calories first', () => {
    expect(groups.highlights.map((h) => [h.key, h.value])).toEqual([
      ['kcal', '238 kcal'],
      ['hydration', '72 %'],
      ['weight', '880 g'],
      ['bake', '45 min'],
      ['oven', '240 °C'],
    ]);
  });

  it('leaves out highlights that were not filled in', () => {
    const sparse = buildFactGroups(
      makeBread({ hydration_pct: null, bake_minutes: null, oven_temp_c: null }),
      t,
      'pl-PL',
    );
    expect(sparse.highlights.map((h) => h.key)).toEqual(['kcal', 'weight']);
  });

  it('lists the ratings in the order crust, spring, crumb, aroma, flavor', () => {
    expect(groups.tasting.map(([kind]) => kind)).toEqual([
      'crust',
      'spring',
      'crumb',
      'aroma',
      'flavor',
    ]);
    expect(groups.tasting[0][2]).toBe(5);
  });

  it('uses null for anything that was not filled in', () => {
    const empty = buildFactGroups(
      makeBread({
        bread_type: null,
        starter: null,
        preferment_pct: null,
        dough_temp_c: null,
        bulk_hours: null,
        bulk_temp_c: null,
        proof_hours: null,
        proof_cold: false,
        steam: false,
        bake_vessel: null,
        dough_weight_g: null,
        crust_rating: null,
      }),
      t,
      'pl-PL',
    );
    expect(byLabel(empty.overview)['Rodzaj']).toBeNull();
    expect(byLabel(empty.overview)['Zaczyn']).toBeNull();
    expect(byLabel(empty.fermentation)['Fermentacja główna']).toBeNull();
    expect(byLabel(empty.baking)['Ubytek wypiekowy']).toBeNull();
    expect(empty.tasting[0][2]).toBeNull();
  });

  it('translates labels into English', () => {
    const en = buildFactGroups(makeBread(), (k, p) => translate('en', k, p), 'en-GB');
    expect(byLabel(en.baking)['Baked in / on']).toBe('Dutch oven');
    expect(en.highlights[3].label).toBe('Bake time');
    expect(en.highlights[0].label).toBe('per 100 g');
  });

  it('works out the calories from the ingredients and the loaf weight', () => {
    expect(groups.nutrition?.totalKcal).toBe(2092);
    expect(groups.nutrition?.per100g).toBe(238);
  });

  it('has no calories, and no calorie highlight, without ingredients', () => {
    const bare = buildFactGroups(makeBread({ ingredients: [] }), t, 'pl-PL');
    expect(bare.nutrition).toBeNull();
    expect(bare.highlights.some((h) => h.key === 'kcal')).toBe(false);
  });
});
