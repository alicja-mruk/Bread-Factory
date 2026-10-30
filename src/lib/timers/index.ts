import type { TranslationKey } from '@/i18n';
import type { Bread } from '@/lib/types';

export type StageKey = 'autolyse' | 'bulk' | 'proof' | 'bake';

export type Stage = { key: StageKey; minutes: number };

export type TimerSession = {
  breadId: string;
  title: string;
  startedAt: number;
  stages: Stage[];
};

export const STAGE_LABEL: Record<StageKey, TranslationKey> = {
  autolyse: 'edit.autolyse',
  bulk: 'edit.bulkHours',
  proof: 'edit.proofHours',
  bake: 'edit.bakeTime',
};

export const buildStages = (bread: Bread): Stage[] => {
  const stages: Stage[] = [
    { key: 'autolyse', minutes: bread.autolyse_min ?? 0 },
    { key: 'bulk', minutes: Math.round((bread.bulk_hours ?? 0) * 60) },
    { key: 'proof', minutes: Math.round((bread.proof_hours ?? 0) * 60) },
    { key: 'bake', minutes: bread.bake_minutes ?? 0 },
  ];

  return stages.filter((stage) => stage.minutes > 0);
};

export type TimelineEntry = Stage & { startsAt: number; endsAt: number };

export const buildTimeline = (session: TimerSession): TimelineEntry[] => {
  let cursor = session.startedAt;

  return session.stages.map((stage) => {
    const startsAt = cursor;
    cursor += stage.minutes * 60_000;

    return { ...stage, startsAt, endsAt: cursor };
  });
};

export type TimerState = {
  timeline: TimelineEntry[];
  current: TimelineEntry | null;
  remainingMs: number;
  progress: number;
  finished: boolean;
};

export const timerState = (session: TimerSession, now: number): TimerState => {
  const timeline = buildTimeline(session);
  const current = timeline.find((entry) => now < entry.endsAt) ?? null;
  const last = timeline.at(-1);

  return {
    timeline,
    current,
    remainingMs: current ? current.endsAt - now : 0,
    progress: current ? (now - current.startsAt) / (current.endsAt - current.startsAt) : 1,
    finished: !current && !!last,
  };
};

export const formatRemaining = (ms: number): string => {
  const totalSeconds = Math.max(0, Math.ceil(ms / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const pad = (n: number) => String(n).padStart(2, '0');

  return hours > 0 ? `${hours}:${pad(minutes)}:${pad(seconds)}` : `${pad(minutes)}:${pad(seconds)}`;
};

export const formatMinutes = (minutes: number, hourUnit: string, minuteUnit: string): string => {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (hours === 0) return `${rest} ${minuteUnit}`;

  return rest === 0 ? `${hours} ${hourUnit}` : `${hours} ${hourUnit} ${rest} ${minuteUnit}`;
};
