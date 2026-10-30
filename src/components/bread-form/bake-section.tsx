import { View } from 'react-native';

import { PresetField } from '@/components/bread-form/preset-field';
import { chipRow, row } from '@/components/bread-form/styles';
import { Section } from '@/components/section';
import { AppText, Chip, Field, type CommunityIconName } from '@/components/ui';
import { NUMBER_PRESETS } from '@/constants/presets';
import { useI18n } from '@/i18n';
import type { Form, SetField } from '@/lib/bread-form';
import { BAKE_VESSELS } from '@/lib/types';

const VESSEL_ICONS: Record<(typeof BAKE_VESSELS)[number], CommunityIconName> = {
  dutch_oven: 'pot-steam-outline',
  roman_pot: 'pot-outline',
  stone: 'image-filter-hdr',
  steel: 'rectangle-outline',
  tin: 'bread-slice-outline',
  tray: 'tray',
};

type BakeSectionProps = { form: Form; set: SetField; bakeLoss: number | null };

export const BakeSection = ({ form, set, bakeLoss }: BakeSectionProps) => {
  const { t } = useI18n();
  return (
    <Section title={t('section.bake')} icon="flame-outline">
      <View style={row}>
        <PresetField presets={NUMBER_PRESETS.oven} style={{ flex: 1 }} label={t('edit.oven')} suffix="°C" value={form.oven} onChangeText={(v) => set('oven', v)} keyboardType="numeric" />
        <PresetField presets={NUMBER_PRESETS.bakeMinutes} style={{ flex: 1 }} label={t('edit.bakeTime')} suffix={t('unit.min')} value={form.bakeMinutes} onChangeText={(v) => set('bakeMinutes', v)} keyboardType="numeric" />
      </View>
      <View style={{ gap: 6 }}>
        <AppText variant="label" secondary>
          {t('vessel.label')}
        </AppText>
        <View style={chipRow}>
          {BAKE_VESSELS.map((v) => (
            <Chip key={v} communityIcon={VESSEL_ICONS[v]} label={t(`vessel.${v}`)} selected={form.vessel === v} onPress={() => set('vessel', form.vessel === v ? null : v)} />
          ))}
          <Chip communityIcon="steam" label={t('edit.steam')} selected={form.steam} onPress={() => set('steam', !form.steam)} />
        </View>
      </View>
      <PresetField presets={NUMBER_PRESETS.internalTemp} label={t('edit.internalTemp')} suffix="°C" value={form.internalTemp} onChangeText={(v) => set('internalTemp', v)} keyboardType="numeric" />
      <View style={row}>
        <PresetField presets={NUMBER_PRESETS.doughWeight} style={{ flex: 1 }} label={t('edit.doughWeight')} suffix={t('unit.g')} value={form.doughWeight} onChangeText={(v) => set('doughWeight', v)} keyboardType="numeric" />
        <Field style={{ flex: 1 }} label={t('edit.loafWeight')} suffix={t('unit.g')} value={form.weight} onChangeText={(v) => set('weight', v)} keyboardType="numeric" />
      </View>
      {bakeLoss !== null ? (
        <AppText variant="small" secondary>
          {t('edit.bakeLoss', { value: bakeLoss })}
        </AppText>
      ) : null}
    </Section>
  );
};
