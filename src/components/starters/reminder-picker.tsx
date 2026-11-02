import { useEffect, useState } from 'react';
import { View } from 'react-native';

import { AppText, Card, Chip } from '@/components/ui';
import { useI18n } from '@/i18n';
import { trackEvent } from '@/lib/analytics';
import { notify } from '@/lib/feedback';
import { REMINDER_OPTIONS, applyReminder, getReminderHours } from '@/lib/starters/reminders';
import { notificationsSupported } from '@/lib/timers/notifications';

type ReminderPickerProps = { starterId: string; name: string };

export const ReminderPicker = ({ starterId, name }: ReminderPickerProps) => {
  const { t } = useI18n();
  const [hours, setHours] = useState(0);

  useEffect(() => {
    getReminderHours(starterId).then(setHours);
  }, [starterId]);

  if (!notificationsSupported) return null;

  const choose = async (value: number) => {
    setHours(value);
    if (!(await applyReminder(starterId, name, value))) {
      setHours(0);
      notify(t('starters.reminderNoPermission'), '', 'info');

      return;
    }
    trackEvent('starter_reminder_set', { hours: value });
  };

  return (
    <Card style={{ gap: 12 }}>
      <AppText variant="label" secondary>
        {t('starters.reminder')}
      </AppText>
      <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
        {REMINDER_OPTIONS.map((value) => (
          <Chip
            key={value}
            label={
              value === 0 ? t('starters.reminderOff') : t('starters.reminderHours', { n: value })
            }
            selected={hours === value}
            onPress={() => choose(value)}
          />
        ))}
      </View>
    </Card>
  );
};
