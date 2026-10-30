import { buildMonthGrid, monthTitle, shiftMonth, weekdayLabels } from '@/lib/calendar';

describe('buildMonthGrid', () => {
  it.each([
    ['October 2026 begins on a Thursday', 2026, 9, 3, 31],
    ['June 2026 begins on a Monday', 2026, 5, 0, 30],
    ['March 2026 begins on a Sunday', 2026, 2, 6, 31],
    ['February 2026 is not a leap year', 2026, 1, 6, 28],
    ['February 2028 is a leap year', 2028, 1, 1, 29],
  ])('%s', (_label, year, month, blanks, days) => {
    const grid = buildMonthGrid(year, month);
    expect(grid.slice(0, blanks).every((cell) => cell === null)).toBe(true);
    expect(grid[blanks]).toBe(1);
    expect(grid).toHaveLength(blanks + days);
  });
});

describe('shiftMonth', () => {
  it.each([
    ['one month forward', { year: 2026, month: 9 }, 1, { year: 2026, month: 10 }],
    ['one month back', { year: 2026, month: 9 }, -1, { year: 2026, month: 8 }],
    ['past December', { year: 2026, month: 11 }, 1, { year: 2027, month: 0 }],
    ['before January', { year: 2026, month: 0 }, -1, { year: 2025, month: 11 }],
    ['a whole year forward', { year: 2026, month: 9 }, 12, { year: 2027, month: 9 }],
    ['a whole year back', { year: 2026, month: 9 }, -12, { year: 2025, month: 9 }],
  ])('moves %s', (_label, from, delta, expected) => {
    expect(shiftMonth(from, delta)).toEqual(expected);
  });
});

describe('weekdayLabels', () => {
  it.each([
    ['en-GB', ['M', 'T', 'W', 'T', 'F', 'S', 'S']],
    ['pl-PL', ['P', 'W', 'Ś', 'C', 'P', 'S', 'N']],
  ])('starts on Monday in %s', (locale, expected) => {
    expect(weekdayLabels(locale)).toEqual(expected);
  });
});

describe('monthTitle', () => {
  it.each([
    ['en-GB', /^October 2026$/],
    ['pl-PL', /^październik 2026$/i],
  ])('shows the month and year in %s', (locale, expected) => {
    expect(monthTitle(2026, 9, locale)).toMatch(expected);
  });
});
