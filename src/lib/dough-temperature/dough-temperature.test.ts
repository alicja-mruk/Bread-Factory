import { waterTemperature } from '@/lib/dough-temperature';

describe('waterTemperature', () => {
  it('uses three times the target minus flour, room and friction without a pre-ferment', () => {
    expect(waterTemperature({ targetC: 25, flourC: 20, roomC: 22, frictionC: 12 })).toEqual({
      celsius: 21,
      status: 'ok',
    });
  });

  it('uses four times the target and counts the pre-ferment when there is one', () => {
    expect(
      waterTemperature({ targetC: 25, flourC: 20, roomC: 22, frictionC: 12, prefermentC: 24 }),
    ).toEqual({ celsius: 22, status: 'ok' });
  });

  it('treats a missing pre-ferment temperature as no pre-ferment', () => {
    const base = { targetC: 25, flourC: 20, roomC: 22, frictionC: 12 };
    expect(waterTemperature({ ...base, prefermentC: null })).toEqual(waterTemperature(base));
  });

  it('rounds to one decimal', () => {
    expect(
      waterTemperature({ targetC: 24.5, flourC: 19.3, roomC: 21.2, frictionC: 2 }).celsius,
    ).toBe(31);
  });

  it.each([
    ['a hot kitchen asks for ice', { targetC: 24, flourC: 30, roomC: 32, frictionC: 12 }, 'ice'],
    [
      'a cold kitchen asks for warm water',
      { targetC: 24, flourC: 14, roomC: 16, frictionC: 10 },
      'ok',
    ],
    [
      'a freezing flour and room ask for hot water',
      { targetC: 28, flourC: 2, roomC: 2, frictionC: 0 },
      'hot',
    ],
  ] as const)('%s', (_label, input, status) => {
    expect(waterTemperature(input).status).toBe(status);
  });

  it('allows negative results, so the screen can tell the baker to use ice', () => {
    expect(waterTemperature({ targetC: 24, flourC: 30, roomC: 32, frictionC: 12 }).celsius).toBe(
      -2,
    );
  });
});
