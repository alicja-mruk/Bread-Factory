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

export const scheduleStageAlerts = async (session: TimerSession): Promise<boolean> => {
  if (!notificationsSupported) return false;

  const current = await Notifications.getPermissionsAsync();
  const granted = current.granted || (await Notifications.requestPermissionsAsync()).granted;
  if (!granted) return false;

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(CHANNEL, {
      name: t('timers.channel'),
      importance: AndroidImportance.HIGH,
    });
  }

  await cancelStageAlerts();
  const now = Date.now();
  for (const entry of buildTimeline(session)) {
    if (entry.endsAt <= now) continue;
    await Notifications.scheduleNotificationAsync({
      content: {
        title: session.title,
        body: t('timers.stageDone', { stage: t(STAGE_LABEL[entry.key]) }),
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: entry.endsAt,
        channelId: CHANNEL,
      },
    });
  }

  return true;
};

export const cancelStageAlerts = async (): Promise<void> => {
  if (!notificationsSupported) return;
  await Notifications.cancelAllScheduledNotificationsAsync();
};
