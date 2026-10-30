import { nextKind } from '@/lib/photo-kind';

describe('nextKind', () => {
  it.each([
    [null, 'dough'],
    ['dough', 'loaf'],
    ['loaf', 'crumb'],
    ['crumb', 'crust'],
    ['crust', 'other'],
    ['other', null],
  ] as const)('after %s comes %s', (kind, expected) => {
    expect(nextKind(kind)).toBe(expected);
  });
});
