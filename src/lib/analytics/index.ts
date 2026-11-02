import AsyncStorage from '@react-native-async-storage/async-storage';
import type { PostHog } from 'posthog-react-native';

import { loadPostHog } from '@/lib/analytics/load-posthog';

type NoProps = Record<string, never>;

export type AnalyticsEvents = {
  sign_in: { method: 'password' };
  sign_up: { needs_confirmation: boolean };
  sign_out: NoProps;
  auth_failed: { mode: 'in' | 'up'; reason: string };
  bread_viewed: { bread_type: string; photos: number; rating: number; owner: boolean };
  bread_saved: {
    mode: 'created' | 'edited' | 'bake_again';
    photos: number;
    ingredients: number;
    tags: number;
    shared: boolean;
    rated: boolean;
    bread_type: string;
  };
  bread_save_failed: { mode: 'created' | 'edited' | 'bake_again' };
  bread_deleted: NoProps;
  favorite_toggled: { on: boolean };
  bake_again_started: NoProps;
  search_used: { chars: number; results: number };
  filters_changed: { favorites: boolean; tag: boolean; sort: string };
  photo_added: { source: 'library' | 'camera'; count: number };
  photo_kind_set: { kind: string };
  timer_started: { stages: number };
  timer_stopped: { finished: boolean };
  plan_reminder_set: { stages: number; hours_ahead: number };
  scale_saved: { factor_pct: number };
  shopping_list_shared: { breads: number; items: number };
  starter_created: { hydration: number };
  starter_fed: { ratio: string; amount_g: number };
  starter_archived: NoProps;
  starter_reminder_set: { hours: number };
  export: { format: 'csv' | 'json' | 'pdf'; scope: 'all' | 'single'; count: number };
  export_failed: { format: 'csv' | 'json' | 'pdf' };
  import_backup: { count: number; skipped: number };
  import_failed: { reason: 'invalid' | 'error' };
  share_photo: { action: 'share' | 'save' };
  language_changed: { language: string };
  theme_changed: { theme: string };
  analytics_toggled: { enabled: boolean };
};

export type AnalyticsEvent = keyof AnalyticsEvents;

type EventArgs<E extends AnalyticsEvent> = AnalyticsEvents[E] extends NoProps
  ? []
  : [props: AnalyticsEvents[E]];

const STORAGE_KEY = 'chlebek.analytics';
const key = process.env.EXPO_PUBLIC_POSTHOG_KEY ?? '';
const host = process.env.EXPO_PUBLIC_POSTHOG_HOST ?? 'https://eu.i.posthog.com';

export const analyticsConfigured = Boolean(key);

let client: PostHog | null = null;
let enabled = false;

const createClient = async (): Promise<void> => {
  if (!analyticsConfigured || client) return;
  try {
    const PostHogClient = await loadPostHog();
    client = new PostHogClient(key, {
      host,
      persistence: 'file',
      customStorage: AsyncStorage,
      captureAppLifecycleEvents: false,
    });
  } catch {}
};

export const isAnalyticsEnabled = (): boolean => enabled;

export const initAnalytics = async (): Promise<void> => {
  try {
    enabled = (await AsyncStorage.getItem(STORAGE_KEY)) !== 'off';
  } catch {
    enabled = true;
  }
  if (enabled) await createClient();
};

export const setAnalyticsEnabled = async (value: boolean): Promise<void> => {
  enabled = value;
  if (value) {
    await createClient();
    await client?.optIn();
  } else {
    await client?.optOut();
  }
  try {
    await AsyncStorage.setItem(STORAGE_KEY, value ? 'on' : 'off');
  } catch {}
};

const UUID = /\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi;

export const screenName = (pathname: string): string => pathname.replace(UUID, '/:id') || '/';

export const trackEvent = <E extends AnalyticsEvent>(event: E, ...args: EventArgs<E>): void => {
  if (!client || !enabled) return;
  try {
    client.capture(event, args[0] as Record<string, string | number | boolean> | undefined);
  } catch {}
};

export const trackScreen = (pathname: string): void => {
  if (!client || !enabled) return;
  client.screen(screenName(pathname)).catch(() => {});
};
