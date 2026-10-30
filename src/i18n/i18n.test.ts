import { en } from '@/i18n/en';
import { pl } from '@/i18n/pl';
import { FLOUR_PRESETS, PROCESS_PRESETS, STARTER_PRESETS } from '@/constants/presets';
import { RATING_ICONS } from '@/constants/rating-icons';
import { localeFor, t, translate } from '@/i18n';
import { BAKE_VESSELS, BREAD_TYPES } from '@/lib/types';

const placeholders = (text: string) => (text.match(/\{\w+\}/g) ?? []).sort();

describe('dictionaries', () => {
  it('have exactly the same keys in Polish and English', () => {
    expect(Object.keys(en).sort()).toEqual(Object.keys(pl).sort());
  });

  it('have no empty strings', () => {
    for (const [key, value] of [...Object.entries(pl), ...Object.entries(en)]) {
      expect([key, value.trim().length > 0]).toEqual([key, true]);
    }
  });

  it('use the same {placeholders} in both languages', () => {
    for (const key of Object.keys(pl) as (keyof typeof pl)[]) {
      expect([key, placeholders(en[key])]).toEqual([key, placeholders(pl[key])]);
    }
  });

  it('do not contain emoji', () => {
    const emoji = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
    for (const value of [...Object.values(pl), ...Object.values(en)]) {
      expect(emoji.test(value)).toBe(false);
    }
  });
});

describe('translate', () => {
  it.each([
    ['pl', 'Moje chleby'],
    ['en', 'My breads'],
  ] as const)('returns the %s text', (language, expected) => {
    expect(translate(language, 'nav.home')).toBe(expected);
  });

  it.each([
    ['pl', 'common.stars', { n: 4 }, 'Ocena: 4 z 5'],
    ['en', 'share.bake', { min: 45, temp: 240 }, 'Baked 45 min at 240 °C'],
    [
      'en',
      'detail.deleteMessage',
      { title: 'Rye' },
      '"Rye" and its photos will be removed for good.',
    ],
  ] as const)('fills in the parameters in %s %s', (language, key, params, expected) => {
    expect(translate(language, key, params)).toBe(expected);
  });

  it('uses Polish by default outside React', () => {
    expect(t('nav.settings')).toBe('Ustawienia');
  });
});

describe('localeFor', () => {
  it('maps languages to BCP 47 locales', () => {
    expect(localeFor('pl')).toBe('pl-PL');
    expect(localeFor('en')).toBe('en-GB');
  });
});

describe('keys built from constants', () => {
  const keys = new Set(Object.keys(pl));

  it('has a label for every bread type and baking vessel', () => {
    for (const type of BREAD_TYPES)
      expect([type, keys.has(`breadType.${type}`)]).toEqual([type, true]);
    for (const vessel of BAKE_VESSELS)
      expect([vessel, keys.has(`vessel.${vessel}`)]).toEqual([vessel, true]);
  });

  it('has a label for every suggestion chip', () => {
    for (const k of FLOUR_PRESETS) expect([k, keys.has(`preset.flour.${k}`)]).toEqual([k, true]);
    for (const k of STARTER_PRESETS)
      expect([k, keys.has(`preset.starter.${k}`)]).toEqual([k, true]);
    for (const k of PROCESS_PRESETS)
      expect([k, keys.has(`preset.process.${k}`)]).toEqual([k, true]);
  });

  it('has an icon for every rating', () => {
    expect(Object.keys(RATING_ICONS).sort()).toEqual([
      'aroma',
      'crumb',
      'crust',
      'flavor',
      'overall',
      'spring',
    ]);
  });
});
