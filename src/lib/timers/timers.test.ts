import {
  buildStages,
  buildTimeline,
  formatMinutes,
  formatRemaining,
  timerState,
  type TimerSession,
} from '@/lib/timers';
import { makeBread } from '@/test/fixtures';

const session: TimerSession = {
  breadId: 'b',
  title: 'Chleb',
  startedAt: 0,
  stages: [
    { key: 'autolyse', minutes: 30 },
    { key: 'bulk', minutes: 240 },
  ],
};

describe('buildStages', () => {
  it('converts hours to minutes and skips empty stages', () => {
    const stages = buildStages(
      makeBread({ autolyse_min: 30, bulk_hours: 4, proof_hours: null, bake_minutes: 45 }),
    );

    expect(stages).toEqual([
      { key: 'autolyse', minutes: 30 },
      { key: 'bulk', minutes: 240 },
      { key: 'bake', minutes: 45 },
    ]);
  });

  it('is empty when nothing is planned', () => {
    expect(
      buildStages(
        makeBread({ autolyse_min: null, bulk_hours: null, proof_hours: null, bake_minutes: null }),
      ),
    ).toEqual([]);
  });
});

describe('buildTimeline', () => {
  it('places stages one after another', () => {
    const [first, second] = buildTimeline(session);

    expect(first).toMatchObject({ startsAt: 0, endsAt: 1_800_000 });
    expect(second).toMatchObject({ startsAt: 1_800_000, endsAt: 16_200_000 });
  });
});

describe('timerState', () => {
  it.each([
    [900_000, 'autolyse', 900_000, 0.5, false],
    [1_800_000, 'bulk', 14_400_000, 0, false],
    [16_200_000, null, 0, 1, true],
  ])('at %i ms', (now, key, remaining, progress, finished) => {
    const state = timerState(session, now);

    expect(state.current?.key ?? null).toBe(key);
    expect(state.remainingMs).toBe(remaining);
    expect(state.progress).toBe(progress);
    expect(state.finished).toBe(finished);
  });
});

describe('formatRemaining', () => {
  it.each([
    [0, '00:00'],
    [59_000, '00:59'],
    [61_000, '01:01'],
    [3_661_000, '1:01:01'],
    [-5, '00:00'],
  ])('formats %i ms as %s', (ms, text) => {
    expect(formatRemaining(ms)).toBe(text);
  });
});

describe('formatMinutes', () => {
  it.each([
    [45, '45 min'],
    [120, '2 h'],
    [150, '2 h 30 min'],
  ])('formats %i minutes as %s', (minutes, text) => {
    expect(formatMinutes(minutes, 'h', 'min')).toBe(text);
  });
});
