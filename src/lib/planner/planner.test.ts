import { parseClock, planBackwards, startsInPast, targetTime } from '@/lib/planner';
import type { Stage } from '@/lib/timers';

const STAGES: Stage[] = [
  { key: 'autolyse', minutes: 30 },
  { key: 'bulk', minutes: 240 },
  { key: 'bake', minutes: 45 },
];

describe('parseClock', () => {
  it.each([
    ['18:00', { hours: 18, minutes: 0 }],
    ['7:05', { hours: 7, minutes: 5 }],
    ['07.30', { hours: 7, minutes: 30 }],
    [' 23:59 ', { hours: 23, minutes: 59 }],
    ['24:00', null],
    ['12:60', null],
    ['1200', null],
    ['', null],
  ])('reads %j', (text, expected) => {
    expect(parseClock(text)).toEqual(expected);
  });
});

describe('targetTime', () => {
  const now = new Date(2026, 9, 31, 10, 0).getTime();

  it.each([
    [0, new Date(2026, 9, 31, 18, 0).getTime()],
    [1, new Date(2026, 10, 1, 18, 0).getTime()],
  ])('puts %d days ahead at the given hour', (offset, expected) => {
    expect(targetTime({ hours: 18, minutes: 0 }, offset, now)).toBe(expected);
  });
});

describe('planBackwards', () => {
  const readyAt = new Date(2026, 9, 31, 18, 0).getTime();
  const plan = planBackwards(STAGES, readyAt);

  it('ends the last stage at the ready time', () => {
    expect(plan.at(-1)?.endsAt).toBe(readyAt);
  });

  it('chains the stages without gaps', () => {
    expect(plan[1].endsAt).toBe(plan[2].startsAt);
    expect(plan[0].endsAt).toBe(plan[1].startsAt);
  });

  it('starts the first stage the total duration before', () => {
    expect(readyAt - plan[0].startsAt).toBe((30 + 240 + 45) * 60_000);
  });

  it('keeps the stage order', () => {
    expect(plan.map((p) => p.key)).toEqual(['autolyse', 'bulk', 'bake']);
  });

  it.each([
    [readyAt - 400 * 60_000, false],
    [readyAt - 60 * 60_000, true],
  ])('knows whether the start is already past (now=%d)', (now, expected) => {
    expect(startsInPast(plan, now)).toBe(expected);
  });

  it('handles an empty plan', () => {
    expect(planBackwards([], readyAt)).toEqual([]);
    expect(startsInPast([], readyAt)).toBe(false);
  });
});
