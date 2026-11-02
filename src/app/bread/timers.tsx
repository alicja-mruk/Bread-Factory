import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { View } from 'react-native';

import { Bar } from '@/components/stats/bar';
import { StageList } from '@/components/timers/stage-list';
import { AppText, Button, Card, InfoNote, Screen } from '@/components/ui';
import { useBread } from '@/api/breads';
import { useI18n } from '@/i18n';
import { trackEvent } from '@/lib/analytics';
import { notify } from '@/lib/feedback';
import {
  STAGE_LABEL,
  buildStages,
  formatRemaining,
  timerState,
  type TimerSession,
} from '@/lib/timers';
import {
  cancelStageAlerts,
  loadSession,
  notificationsSupported,
  saveSession,
  scheduleStageAlerts,
} from '@/lib/timers/notifications';

const Timers = () => {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t } = useI18n();
  const { bread } = useBread(id);
  const [session, setSession] = useState<TimerSession | null>(null);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    loadSession().then((stored) => setSession(stored?.breadId === id ? stored : null));
  }, [id]);

  useEffect(() => {
    if (!session) return;
    const interval = setInterval(() => setNow(Date.now()), 1000);

    return () => clearInterval(interval);
  }, [session]);

  if (!bread) return null;

  const stages = buildStages(bread);

  const start = async () => {
    const next: TimerSession = {
      breadId: bread.id,
      title: bread.title,
      startedAt: Date.now(),
      stages,
    };
    trackEvent('timer_started', { stages: stages.length });
    setNow(next.startedAt);
    setSession(next);
    await saveSession(next);
    if (notificationsSupported && !(await scheduleStageAlerts(next))) {
      notify(t('timers.noPermission'), t('timers.noPermissionHelp'), 'info');
    }
  };

  const stop = async () => {
    trackEvent('timer_stopped', { finished: !!state?.finished });
    setSession(null);
    await saveSession(null);
    await cancelStageAlerts();
  };

  if (stages.length === 0) {
    return (
      <Screen>
        <InfoNote text={t('timers.empty')} />
      </Screen>
    );
  }

  const state = session ? timerState(session, now) : null;
  const doneKeys = state ? state.timeline.filter((e) => e.endsAt <= now).map((e) => e.key) : [];

  return (
    <Screen>
      <AppText variant="title" style={{ fontSize: 24 }}>
        {bread.title}
      </AppText>
      {state ? (
        <Card style={{ alignItems: 'center', gap: 10, paddingVertical: 24 }}>
          <AppText variant="label" secondary>
            {state.current ? t(STAGE_LABEL[state.current.key]) : t('timers.finished')}
          </AppText>
          <AppText variant="display" style={{ fontSize: 56, lineHeight: 62 }}>
            {formatRemaining(state.remainingMs)}
          </AppText>
          <View style={{ width: '100%' }}>
            <Bar
              label=""
              value={state.progress}
              max={1}
              display={`${Math.round(state.progress * 100)}%`}
            />
          </View>
        </Card>
      ) : null}
      <StageList stages={stages} currentKey={state?.current?.key} doneKeys={doneKeys} />
      {!notificationsSupported ? <InfoNote text={t('timers.webNote')} /> : null}
      {session ? (
        <Button
          variant="secondary"
          icon="stop-circle-outline"
          label={t('timers.stop')}
          onPress={stop}
        />
      ) : (
        <Button icon="play" label={t('timers.start')} onPress={start} />
      )}
    </Screen>
  );
};

export default Timers;
