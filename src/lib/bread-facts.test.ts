import { translate } from '@/i18n';
import { buildFactGroups } from '@/lib/bread-facts';
import { makeBread } from '@/test/fixtures';

const t = (key: Parameters<typeof translate>[1], params?: Record<string, string | number>) => translate('pl', key, params);
const asObject = (facts: [string, string | null][]) => Object.fromEntries(facts);

describe('buildFactGroups', () => {
  const groups = buildFactGroups(makeBread(), t, 'pl-PL');

  it('describes the bread in the overview', () => {
    const overview = asObject(groups.overview);
    expect(overview['Rodzaj']).toBe('Na zakwasie');
    expect(overview['Mąka']).toBe('Pszenna typ 650');
    expect(overview['Nawodnienie']).toBe('72 %');
    expect(overview['Zaczyn']).toBe('20 % · Zakwas żytni');
  });

  it('summarises fermentation, joining time and temperature', () => {
    const fermentation = asObject(groups.fermentation);
    expect(fermentation['Temp. ciasta']).toBe('25 °C');
    expect(fermentation['Autoliza']).toBe('30 min');
    expect(fermentation['Fermentacja główna']).toBe('4 godz. · 24 °C');
    expect(fermentation['Liczba złożeń']).toBe('3');
    expect(fermentation['Garowanie']).toBe('12 godz. · w lodówce');
  });

  it('summarises baking and calculates the bake loss', () => {
    const baking = asObject(groups.baking);
    expect(baking['Piekarnik']).toBe('240 °C');
    expect(baking['Sposób pieczenia']).toBe('Garnek żeliwny');
    expect(baking['Para']).toBe('tak');
    expect(baking['Waga ciasta']).toBe('1000 g');
    expect(baking['Waga bochenka']).toBe('880 g');
    expect(baking['Ubytek wypiekowy']).toBe('12 %');
  });

  it('lists the ratings in the order crust, spring, crumb, aroma, flavor', () => {
    expect(groups.tasting.map(([kind]) => kind)).toEqual(['crust', 'spring', 'crumb', 'aroma', 'flavor']);
    expect(groups.tasting[0][2]).toBe(5);
  });

  it('uses null for anything that was not filled in', () => {
    const empty = buildFactGroups(
      makeBread({
        bread_type: null,
        flour: null,
        hydration_pct: null,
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
    const all = [...empty.overview.slice(1), ...empty.fermentation, ...empty.baking.filter(([k]) => k !== 'Piekarnik')];
    expect(asObject(empty.overview)['Rodzaj']).toBeNull();
    expect(asObject(empty.fermentation)['Fermentacja główna']).toBeNull();
    expect(asObject(empty.baking)['Ubytek wypiekowy']).toBeNull();
    expect(empty.tasting[0][2]).toBeNull();
    expect(all.length).toBeGreaterThan(0);
  });

  it('translates labels into English', () => {
    const en = buildFactGroups(makeBread(), (k, p) => translate('en', k, p), 'en-GB');
    expect(asObject(en.baking)['Oven']).toBe('240 °C');
    expect(asObject(en.baking)['Baked in / on']).toBe('Dutch oven');
  });
});
