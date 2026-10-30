import { formatDate, parseIso, parseNumber, todayIso, toIso } from '@/lib/format';

describe('parseNumber', () => {
  it.each([
    ['12', 12],
    [' 12 ', 12],
    ['1,5', 1.5],
    ['1.5', 1.5],
    ['0', 0],
  ])('parses "%s" as %s', (text, expected) => {
    expect(parseNumber(text)).toBe(expected);
  });

  it.each(['', '   ', 'abc', '1,2,3'])('returns null for "%s"', (text) => {
    expect(parseNumber(text)).toBeNull();
  });
});

describe('iso dates', () => {
  it('parses an ISO date as a local date', () => {
    const d = parseIso('2026-10-30');
    expect([d.getFullYear(), d.getMonth(), d.getDate()]).toEqual([2026, 9, 30]);
  });

  it('round-trips through toIso without shifting the day', () => {
    for (const iso of ['2026-01-01', '2026-03-29', '2026-10-25', '2026-12-31']) {
      expect(toIso(parseIso(iso))).toBe(iso);
    }
  });

  it('pads month and day', () => {
    expect(toIso(new Date(2026, 0, 5))).toBe('2026-01-05');
  });

  it('todayIso matches the local date', () => {
    expect(todayIso()).toBe(toIso(new Date()));
  });
});

describe('formatDate', () => {
  it('formats in Polish', () => {
    expect(formatDate('2026-10-30', 'pl-PL')).toMatch(/30.*(paź|10).*2026/);
  });

  it('formats in English', () => {
    expect(formatDate('2026-10-30', 'en-GB')).toMatch(/30.*Oct.*2026/);
  });
});
