import AsyncStorage from '@react-native-async-storage/async-storage';

import { t } from '@/i18n';
import { allowNotifications, cancelReminder, remindAt } from '@/lib/timers/notifications';

export const REMINDER_OPTIONS = [0, 12, 24, 48] as const;

const keyOf = (starterId: string) => `chlebek.starter-reminder.${starterId}`;
const idOf = (starterId: string) => `starter-${starterId}`;

export const getReminderHours = async (starterId: string): Promise<number> => {
  try {
    return Number(await AsyncStorage.getItem(keyOf(starterId))) || 0;
  } catch {
    return 0;
  }
};

export const applyReminder = async (
  starterId: string,
  name: string,
  hours: number,
  from: number = Date.now(),
): Promise<boolean> => {
  await AsyncStorage.setItem(keyOf(starterId), String(hours));
  if (hours === 0) {
    await cancelReminder(idOf(starterId));

    return true;
  }
  if (!(await allowNotifications(t('starters.reminderChannel')))) return false;
  await remindAt(
    idOf(starterId),
    from + hours * 3_600_000,
    name,
    t('starters.reminderBody', { name }),
  );

  return true;
};
