import { View } from 'react-native';

import { PresetField } from '@/components/bread-form/preset-field';
import { chipRow, row } from '@/components/bread-form/styles';
import { QuickText, QuickValues } from '@/components/quick-values';
import { Section } from '@/components/section';
import { AppText, Chip, Divider, Field, IconButton } from '@/components/ui';
import { FLOUR_PRESETS, NUMBER_PRESETS, STARTER_PRESETS } from '@/constants/presets';
import type { IngredientsApi } from '@/hooks/use-bread-form';
import { useI18n } from '@/i18n';
import type { Form, SetField } from '@/lib/bread-form';
import { parseNumber } from '@/lib/format';
import type { Formula } from '@/lib/formula';
import { useTheme } from '@/lib/theme';
import type { IngredientKind } from '@/lib/types';

type QuickIngredientKey = 'flour' | 'water' | 'salt' | 'yeast' | 'starter' | 'oil' | 'seeds' | 'honey';

const QUICK_INGREDIENTS: { key: QuickIngredientKey; kind: IngredientKind }[] = [
  { key: 'flour', kind: 'flour' },
  { key: 'water', kind: 'water' },
  { key: 'salt', kind: 'salt' },
  { key: 'yeast', kind: 'other' },
  { key: 'starter', kind: 'starter' },
  { key: 'oil', kind: 'other' },
  { key: 'seeds', kind: 'other' },
  { key: 'honey', kind: 'other' },
];

type FormulaSectionProps = {
  form: Form;
  set: SetField;
  ingredients: IngredientsApi;
  formula: Formula;
};

export const FormulaSection = ({ form, set, ingredients, formula }: FormulaSectionProps) => {
  const { colors } = useTheme();
  const { t } = useI18n();

  return (
    <Section title={t('section.formula')} icon="flask-outline">
      <Field label={t('edit.flour')} value={form.flour} onChangeText={(v) => set('flour', v)} placeholder={t('edit.flourPlaceholder')} />
      <QuickText
        items={FLOUR_PRESETS.map((k) => ({ key: k, label: t(`preset.flour.${k}`) }))}
        isUsed={(label) => form.flour.includes(label)}
        onPick={(label) => set('flour', form.flour.includes(label) ? form.flour : form.flour.trim() ? `${form.flour.trim()} + ${label}` : label)}
      />
      {ingredients.rows.map((r, i) => {
        const pct = formula.pct(parseNumber(r.grams));
        return (
          <View key={i} style={{ gap: 6 }}>
            <View style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-end' }}>
              <Field style={{ flex: 2 }} label={i === 0 ? t('edit.ingredientName') : ''} accessibilityLabel={`${t('edit.ingredientName')} ${i + 1}`} value={r.name} onChangeText={(v) => ingredients.rename(i, v)} />
              <Field
                style={{ flex: 1 }}
                label={i === 0 ? t('edit.ingredientAmount') : ''}
                accessibilityLabel={`${t('edit.ingredientAmount')} ${i + 1}`}
                suffix={pct !== null ? `${t('unit.g')} · ${pct}%` : t('unit.g')}
                value={r.grams}
                onChangeText={(v) => ingredients.update(i, { grams: v })}
                keyboardType="decimal-pad"
              />
              <IconButton icon="remove-circle-outline" label={t('edit.removeIngredient')} color={colors.danger} onPress={() => ingredients.remove(i)} />
            </View>
          </View>
        );
      })}

      <View style={chipRow}>
        {QUICK_INGREDIENTS.map(({ key, kind }) => (
          <Chip
            key={key}
            icon="add"
            label={t(`ingredient.${key}`)}
            onPress={() => ingredients.add({ name: t(`ingredient.${key}`), grams: '', kind })}
          />
        ))}
        <Chip icon="add" label={t('edit.otherIngredient')} onPress={() => ingredients.add({ name: '', grams: '', kind: 'other' })} />
      </View>

      {formula.flour > 0 ? (
        <>
          <Divider />
          <AppText variant="small" secondary>
            {[
              `${t('formula.totalFlour')}: ${formula.flour} g`,
              formula.water ? `${t('formula.totalWater')}: ${formula.water} g` : null,
              formula.saltPct !== null ? `${t('formula.salt')}: ${formula.saltPct}%` : null,
            ]
              .filter(Boolean)
              .join('  ·  ')}
          </AppText>
          <Divider />
        </>
      ) : null}

      <View style={row}>
        <PresetField
          presets={NUMBER_PRESETS.hydration}
          style={{ flex: 1 }}
          label={t('edit.hydration')}
          suffix="%"
          value={form.hydration}
          onChangeText={(v) => set('hydration', v)}
          placeholder={formula.hydration !== null ? t('formula.computedHydration', { value: formula.hydration }) : undefined}
          keyboardType="decimal-pad"
        />
        <PresetField presets={NUMBER_PRESETS.preferment} style={{ flex: 1 }} label={t('edit.preferment')} suffix="%" value={form.preferment} onChangeText={(v) => set('preferment', v)} keyboardType="decimal-pad" />
      </View>
      <Field label={t('edit.starter')} value={form.starter} onChangeText={(v) => set('starter', v)} placeholder={t('edit.starterPlaceholder')} />
      <QuickValues
        values={STARTER_PRESETS.map((k) => t(`preset.starter.${k}`))}
        current={form.starter}
        onPick={(v) => set('starter', v)}
      />
    </Section>
  );
};
