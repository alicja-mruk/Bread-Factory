import dayjs from 'dayjs';

import type { Stage, TimelineEntry } from '@/lib/timers';

export type Clock = { hours: number; minutes: number };

export const parseClock = (text: string): Clock | null => {
  const match = /^\s*(\d{1,2})[:.](\d{2})\s*$/.exec(text);
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);

  return hours < 24 && minutes < 60 ? { hours, minutes } : null;
};

export const targetTime = (clock: Clock, dayOffset: number, now: number): number => {
  return dayjs(now)
    .add(dayOffset, 'day')
    .hour(clock.hours)
    .minute(clock.minutes)
    .second(0)
    .millisecond(0)
    .valueOf();
};

export const planBackwards = (stages: Stage[], readyAt: number): TimelineEntry[] => {
  let cursor = readyAt;
  const entries: TimelineEntry[] = [];

  for (const stage of [...stages].reverse()) {
    const endsAt = cursor;
    cursor -= stage.minutes * 60_000;
    entries.unshift({ ...stage, startsAt: cursor, endsAt });
  }

  return entries;
};

export const startsInPast = (plan: TimelineEntry[], now: number): boolean =>
  plan.length > 0 && plan[0].startsAt < now;
