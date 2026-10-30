import { buildMonthGrid, monthTitle, shiftMonth, weekdayLabels } from '@/lib/calendar';

describe('buildMonthGrid', () => {
  it('starts the week on Monday: October 2026 begins on a Thursday', () => {
    const grid = buildMonthGrid(2026, 9);
    expect(grid.slice(0, 3)).toEqual([null, null, null]);
    expect(grid[3]).toBe(1);
    expect(grid).toHaveLength(3 + 31);
  });

  it('has no leading blanks when the month starts on a Monday (June 2026)', () => {
    const grid = buildMonthGrid(2026, 5);
    expect(grid[0]).toBe(1);
    expect(grid).toHaveLength(30);
  });

  it('puts a Sunday start in the last column (March 2026)', () => {
    const grid = buildMonthGrid(2026, 2);
    expect(grid.slice(0, 6).every((cell) => cell === null)).toBe(true);
    expect(grid[6]).toBe(1);
  });

  it('knows leap years', () => {
    expect(buildMonthGrid(2028, 1).filter(Boolean)).toHaveLength(29);
    expect(buildMonthGrid(2026, 1).filter(Boolean)).toHaveLength(28);
  });
});

describe('shiftMonth', () => {
  it('moves forward and back', () => {
    expect(shiftMonth({ year: 2026, month: 9 }, 1)).toEqual({ year: 2026, month: 10 });
    expect(shiftMonth({ year: 2026, month: 9 }, -1)).toEqual({ year: 2026, month: 8 });
  });

  it('rolls over the year in both directions', () => {
    expect(shiftMonth({ year: 2026, month: 11 }, 1)).toEqual({ year: 2027, month: 0 });
    expect(shiftMonth({ year: 2026, month: 0 }, -1)).toEqual({ year: 2025, month: 11 });
  });

  it('can jump a whole year', () => {
    expect(shiftMonth({ year: 2026, month: 9 }, 12)).toEqual({ year: 2027, month: 9 });
    expect(shiftMonth({ year: 2026, month: 9 }, -12)).toEqual({ year: 2025, month: 9 });
  });
});

describe('weekdayLabels', () => {
  it('returns seven labels starting on Monday', () => {
    const labels = weekdayLabels('en-GB');
    expect(labels).toHaveLength(7);
    expect(labels[0]).toBe('M');
    expect(labels[6]).toBe('S');
  });

  it('uses Polish initials', () => {
    expect(weekdayLabels('pl-PL')).toEqual(['P', 'W', 'Ś', 'C', 'P', 'S', 'N']);
  });
});

describe('monthTitle', () => {
  it('shows the month and year', () => {
    expect(monthTitle(2026, 9, 'en-GB')).toBe('October 2026');
    expect(monthTitle(2026, 9, 'pl-PL').toLowerCase()).toContain('październik');
  });
});
