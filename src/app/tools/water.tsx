import { useState } from 'react';
import { View } from 'react-native';

import { QuickValues } from '@/components/quick-values';
import { WaterResult } from '@/components/tools/water-result';
import { AppText, Card, Chip, Field, InfoNote, Screen } from '@/components/ui';
import { useI18n } from '@/i18n';
import { waterTemperature } from '@/lib/dough-temperature';
import { parseNumber } from '@/lib/format';

const FRICTION = [
  { key: 'hand', value: 2 },
  { key: 'planetary', value: 10 },
  { key: 'spiral', value: 12 },
] as const;

const WaterTemperature = () => {
  const { t } = useI18n();
  const [target, setTarget] = useState('25');
  const [flour, setFlour] = useState('20');
  const [room, setRoom] = useState('22');
  const [friction, setFriction] = useState('2');
  const [usePreferment, setUsePreferment] = useState(false);
  const [preferment, setPreferment] = useState('24');

  const numbers = [target, flour, room, friction].map(parseNumber);
  const ready =
    numbers.every((n) => n !== null) && (!usePreferment || parseNumber(preferment) !== null);
  const result = ready
    ? waterTemperature({
        targetC: numbers[0]!,
        flourC: numbers[1]!,
        roomC: numbers[2]!,
        frictionC: numbers[3]!,
        prefermentC: usePreferment ? parseNumber(preferment) : null,
      })
    : null;

  return (
    <Screen>
      <WaterResult result={result} />
      <Card style={{ gap: 16 }}>
        <Field
          label={t('water.target')}
          suffix="°C"
          value={target}
          onChangeText={setTarget}
          keyboardType="decimal-pad"
        />
        <QuickValues values={[24, 25, 26]} current={target} onPick={setTarget} unit="°C" />
        <View style={{ flexDirection: 'row', gap: 16 }}>
          <Field
            style={{ flex: 1 }}
            label={t('water.flour')}
            suffix="°C"
            value={flour}
            onChangeText={setFlour}
            keyboardType="decimal-pad"
          />
          <Field
            style={{ flex: 1 }}
            label={t('water.room')}
            suffix="°C"
            value={room}
            onChangeText={setRoom}
            keyboardType="decimal-pad"
          />
        </View>
        <Field
          label={t('water.friction')}
          suffix="°C"
          value={friction}
          onChangeText={setFriction}
          keyboardType="decimal-pad"
        />
        <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
          {FRICTION.map(({ key, value }) => (
            <Chip
              key={key}
              label={t(`water.friction.${key}`)}
              selected={friction === String(value)}
              onPress={() => setFriction(String(value))}
            />
          ))}
        </View>
        <View style={{ flexDirection: 'row' }}>
          <Chip
            icon="flask-outline"
            label={t('water.usePreferment')}
            selected={usePreferment}
            onPress={() => setUsePreferment((v) => !v)}
          />
        </View>
        {usePreferment ? (
          <Field
            label={t('water.preferment')}
            suffix="°C"
            value={preferment}
            onChangeText={setPreferment}
            keyboardType="decimal-pad"
          />
        ) : null}
      </Card>
      <InfoNote text={t('water.how')} />
      <AppText variant="small" secondary>
        {t('water.frictionHelp')}
      </AppText>
    </Screen>
  );
};

export default WaterTemperature;
