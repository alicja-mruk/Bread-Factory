import { View } from 'react-native';

import { TagsField } from '@/components/bread-form/tags-field';
import { chipRow } from '@/components/bread-form/styles';
import { DateField } from '@/components/date-field';
import { Section } from '@/components/section';
import { AppText, Chip, Field } from '@/components/ui';
import { useI18n } from '@/i18n';
import type { Form, SetField } from '@/lib/bread-form';
import { BREAD_TYPES } from '@/lib/types';

type BasicsSectionProps = { form: Form; set: SetField };

export const BasicsSection = ({ form, set }: BasicsSectionProps) => {
  const { t } = useI18n();

  return (
    <Section title={t('section.basics')} icon="information-circle-outline">
      <Field
        label={t('edit.name')}
        value={form.title}
        onChangeText={(v) => set('title', v)}
        placeholder={t('edit.namePlaceholder')}
      />
      <View style={{ gap: 6 }}>
        <AppText variant="label" secondary>
          {t('breadType.label')}
        </AppText>
        <View style={chipRow}>
          {BREAD_TYPES.map((type) => (
            <Chip
              key={type}
              label={t(`breadType.${type}`)}
              selected={form.breadType === type}
              onPress={() => set('breadType', form.breadType === type ? null : type)}
            />
          ))}
        </View>
      </View>
      <DateField
        label={t('edit.bakedOn')}
        value={form.bakedOn}
        onChange={(v) => set('bakedOn', v)}
      />
      <TagsField tags={form.tags} onChange={(tags) => set('tags', tags)} />
      <View style={{ gap: 8 }}>
        <View style={chipRow}>
          <Chip
            icon="people-outline"
            label={t('share.withBakers')}
            selected={form.shared}
            onPress={() => set('shared', !form.shared)}
          />
        </View>
        <AppText variant="small" secondary>
          {t('share.withBakersHelp')}
        </AppText>
      </View>
    </Section>
  );
};
