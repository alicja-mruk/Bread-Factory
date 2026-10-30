import { router } from 'expo-router';
import { View } from 'react-native';

import { PresetField } from '@/components/bread-form/preset-field';
import { row } from '@/components/bread-form/styles';
import { SubSection } from '@/components/bread-form/sub-section';
import { QuickText } from '@/components/quick-values';
import { Section } from '@/components/section';
import { Chip, Field } from '@/components/ui';
import { NUMBER_PRESETS, PROCESS_PRESETS } from '@/constants/presets';
import { useI18n } from '@/i18n';
import type { Form, SetField } from '@/lib/bread-form';

type FermentationSectionProps = { form: Form; set: SetField };

export const FermentationSection = ({ form, set }: FermentationSectionProps) => {
  const { t } = useI18n();

  return (
    <Section title={t('section.fermentation')} icon="timer-outline">
      <SubSection first title={t('sub.afterMixing')} icon="thermometer">
        <View style={row}>
          <PresetField
            presets={NUMBER_PRESETS.doughTemp}
            style={{ flex: 1 }}
            label={t('edit.doughTemp')}
            suffix="°C"
            value={form.doughTemp}
            onChangeText={(v) => set('doughTemp', v)}
            placeholder="24–26"
            keyboardType="decimal-pad"
          />
          <PresetField
            presets={NUMBER_PRESETS.autolyse}
            style={{ flex: 1 }}
            label={t('edit.autolyse')}
            suffix={t('unit.min')}
            value={form.autolyse}
            onChangeText={(v) => set('autolyse', v)}
            keyboardType="numeric"
          />
        </View>
        <Chip
          icon="thermometer-outline"
          label={t('tools.water')}
          onPress={() => router.push('/tools/water')}
        />
      </SubSection>

      <SubSection title={t('sub.rising')} icon="clock-outline">
        <View style={row}>
          <PresetField
            presets={NUMBER_PRESETS.bulkHours}
            style={{ flex: 1 }}
            label={t('edit.bulkHours')}
            suffix={t('unit.h')}
            value={form.bulkHours}
            onChangeText={(v) => set('bulkHours', v)}
            keyboardType="decimal-pad"
          />
          <PresetField
            presets={NUMBER_PRESETS.bulkTemp}
            style={{ flex: 1 }}
            label={t('edit.bulkTemp')}
            suffix="°C"
            value={form.bulkTemp}
            onChangeText={(v) => set('bulkTemp', v)}
            keyboardType="decimal-pad"
          />
        </View>
        <PresetField
          presets={NUMBER_PRESETS.folds}
          label={t('edit.folds')}
          value={form.folds}
          onChangeText={(v) => set('folds', v)}
          keyboardType="numeric"
        />
      </SubSection>

      <SubSection title={t('sub.proofing')} icon="timer-outline">
        <PresetField
          presets={NUMBER_PRESETS.proofHours}
          label={t('edit.proofHours')}
          suffix={t('unit.h')}
          value={form.proofHours}
          onChangeText={(v) => set('proofHours', v)}
          keyboardType="decimal-pad"
        />
        <View style={{ flexDirection: 'row' }}>
          <Chip
            icon="snow-outline"
            label={t('edit.proofCold')}
            selected={form.proofCold}
            onPress={() => set('proofCold', !form.proofCold)}
          />
        </View>
      </SubSection>

      <SubSection title={t('sub.process')} icon="notebook-outline">
        <Field
          label=""
          accessibilityLabel={t('edit.process')}
          value={form.process}
          onChangeText={(v) => set('process', v)}
          multiline
          placeholder={t('edit.processPlaceholder')}
        />
        <QuickText
          items={PROCESS_PRESETS.map((k) => ({ key: k, label: t(`preset.process.${k}`) }))}
          isUsed={(label) => form.process.includes(label)}
          onPick={(label) =>
            set(
              'process',
              form.process.includes(label)
                ? form.process
                : form.process.trim()
                  ? `${form.process.trim()}, ${label.toLowerCase()}`
                  : label,
            )
          }
        />
      </SubSection>
    </Section>
  );
};
