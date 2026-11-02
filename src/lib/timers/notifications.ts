import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import { Platform } from 'react-native';

import { t } from '@/i18n';
import { STAGE_LABEL, buildTimeline, type TimerSession } from '@/lib/timers';

const STORAGE_KEY = 'chlebek.timer';
const CHANNEL = 'timers';

export const loadSession = async (): Promise<TimerSession | null> => {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);

    return raw ? (JSON.parse(raw) as TimerSession) : null;
  } catch {
    return null;
  }
};

export const saveSession = async (session: TimerSession | null): Promise<void> => {
  if (session) await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(session));
  else await AsyncStorage.removeItem(STORAGE_KEY);
};

export const notificationsSupported = Platform.OS !== 'web';

if (notificationsSupported) {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

const STAGE_PREFIX = 'stage-';

let channelReady = false;

const ensureChannel = async (channelName: string): Promise<void> => {
  if (Platform.OS !== 'android') return;
  try {
    await Notifications.setNotificationChannelAsync(CHANNEL, {
      name: channelName,
      importance: AndroidImportance.HIGH,
    });
    channelReady = true;
  } catch {
    channelReady = false;
  }
};

export const allowNotifications = async (channelName: string): Promise<boolean> => {
  if (!notificationsSupported) return false;

  await ensureChannel(channelName);
  const current = await Notifications.getPermissionsAsync();

  return current.granted || (await Notifications.requestPermissionsAsync()).granted;
};

export const remindAt = async (
  identifier: string,
  at: number,
  title: string,
  body: string,
): Promise<void> => {
  await Notifications.cancelScheduledNotificationAsync(identifier);
  await Notifications.scheduleNotificationAsync({
    identifier,
    content: { title, body },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: at,
      ...(channelReady ? { channelId: CHANNEL } : {}),
    },
  });
};

export const cancelReminder = async (identifier: string): Promise<void> => {
  if (!notificationsSupported) return;
  await Notifications.cancelScheduledNotificationAsync(identifier);
};

export const scheduleStageAlerts = async (session: TimerSession): Promise<boolean> => {
  if (!(await allowNotifications(t('timers.channel')))) return false;

  await cancelStageAlerts();
  const now = Date.now();
  const timeline = buildTimeline(session);
  for (const [index, entry] of timeline.entries()) {
    if (entry.endsAt <= now) continue;
    await remindAt(
      `${STAGE_PREFIX}${index}`,
      entry.endsAt,
      session.title,
      t('timers.stageDone', { stage: t(STAGE_LABEL[entry.key]) }),
    );
  }

  return true;
};

export const cancelStageAlerts = async (): Promise<void> => {
  if (!notificationsSupported) return;
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  await Promise.all(
    scheduled
      .filter((n) => n.identifier.startsWith(STAGE_PREFIX))
      .map((n) => Notifications.cancelScheduledNotificationAsync(n.identifier)),
  );
};
