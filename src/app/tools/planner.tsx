import { useState } from 'react';
import { View } from 'react-native';

import { HomeEmpty } from '@/components/home/home-empty';
import { BreadPicker } from '@/components/compare/bread-picker';
import { PlanList } from '@/components/planner/plan-list';
import { AppText, Button, Card, Chip, Field, InfoNote, Screen } from '@/components/ui';
import { useBreads } from '@/api/breads';
import { useI18n } from '@/i18n';
import { trackEvent } from '@/lib/analytics';
import { notify } from '@/lib/feedback';
import { formatTime } from '@/lib/format';
import { parseClock, planBackwards, startsInPast, targetTime } from '@/lib/planner';
import { buildStages } from '@/lib/timers';
import { allowNotifications, notificationsSupported, remindAt } from '@/lib/timers/notifications';

const PLAN_REMINDER = 'planner-start';

const BakePlanner = () => {
  const { t, locale } = useI18n();
  const { all, loading, error } = useBreads('');
  const [breadId, setBreadId] = useState<string | null>(null);
  const [time, setTime] = useState('18:00');
  const [dayOffset, setDayOffset] = useState(1);
  const [now] = useState(() => Date.now());

  const bread = all.find((b) => b.id === breadId) ?? null;
  const clock = parseClock(time);
  const stages = bread ? buildStages(bread) : [];
  const readyAt = clock ? targetTime(clock, dayOffset, now) : null;
  const plan = readyAt ? planBackwards(stages, readyAt) : [];
  const past = startsInPast(plan, now);
  const timeText = (at: number) => formatTime(at, locale);

  const remind = async () => {
    if (!bread || !readyAt || plan.length === 0) return;
    try {
      if (!(await allowNotifications(t('planner.reminderChannel')))) {
        notify(t('planner.noPermission'), '', 'info');

        return;
      }
      await remindAt(
        PLAN_REMINDER,
        plan[0].startsAt,
        bread.title,
        t('planner.reminderBody', { time: timeText(readyAt) }),
      );
      trackEvent('plan_reminder_set', {
        stages: stages.length,
        hours_ahead: Math.round((plan[0].startsAt - now) / 3_600_000),
      });
      notify(t('planner.reminded'), '', 'info');
    } catch (e) {
      notify(t('common.error'), (e as Error).message);
    }
  };

  if (!loading && all.length === 0) {
    return (
      <Screen>
        <HomeEmpty error={error} query="" help={t('tools.noBreadsHelp')} />
      </Screen>
    );
  }

  return (
    <Screen>
      <BreadPicker
        title={t('planner.pick')}
        breads={all}
        selectedId={breadId}
        onSelect={setBreadId}
      />
      <Card style={{ gap: 14 }}>
        <Field
          label={t('planner.readyAt')}
          value={time}
          onChangeText={setTime}
          keyboardType="numbers-and-punctuation"
        />
        {clock ? null : (
          <AppText variant="small" secondary>
            {t('planner.invalidTime')}
          </AppText>
        )}
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Chip
            label={t('planner.today')}
            selected={dayOffset === 0}
            onPress={() => setDayOffset(0)}
          />
          <Chip
            label={t('planner.tomorrow')}
            selected={dayOffset === 1}
            onPress={() => setDayOffset(1)}
          />
        </View>
      </Card>
      {bread && stages.length === 0 ? <InfoNote text={t('planner.noStages')} /> : null}
      {plan.length > 0 ? (
        <>
          <AppText variant="heading" style={{ fontSize: 20 }}>
            {t('planner.startAt', { time: timeText(plan[0].startsAt) })}
          </AppText>
          <PlanList plan={plan} formatTime={timeText} />
          {past ? <InfoNote text={t('planner.startPast')} /> : null}
          {notificationsSupported ? (
            <Button
              icon="notifications-outline"
              label={t('planner.remind')}
              onPress={remind}
              disabled={past}
            />
          ) : (
            <AppText variant="small" secondary>
              {t('planner.webNote')}
            </AppText>
          )}
        </>
      ) : null}
    </Screen>
  );
};

export default BakePlanner;
