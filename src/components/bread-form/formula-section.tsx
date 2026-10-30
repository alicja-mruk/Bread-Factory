import { View } from 'react-native';

import { FormulaTotals } from '@/components/bread-form/formula-totals';
import { IngredientRow } from '@/components/bread-form/ingredient-row';
import { PresetField } from '@/components/bread-form/preset-field';
import { SubSection } from '@/components/bread-form/sub-section';
import { chipRow, row } from '@/components/bread-form/styles';
import { QuickText, QuickValues } from '@/components/quick-values';
import { Section } from '@/components/section';
import { Chip, Field, InfoNote } from '@/components/ui';
import { FLOUR_PRESETS, NUMBER_PRESETS, STARTER_PRESETS } from '@/constants/presets';
import type { IngredientsApi } from '@/hooks/use-bread-form';
import { useI18n } from '@/i18n';
import type { Form, SetField } from '@/lib/bread-form';
import { parseNumber } from '@/lib/format';
import type { Formula } from '@/lib/formula';
import type { Nutrition } from '@/lib/nutrition';
import type { IngredientKind } from '@/lib/types';

type QuickIngredientKey =
  'flour' | 'water' | 'salt' | 'yeast' | 'starter' | 'oil' | 'seeds' | 'honey';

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
  nutrition: Nutrition | null;
};

export const FormulaSection = ({
  form,
  set,
  ingredients,
  formula,
  nutrition,
}: FormulaSectionProps) => {
  const { t } = useI18n();

  return (
    <Section title={t('section.formula')} icon="flask-outline">
      <SubSection first title={t('sub.flour')} icon="grain">
        <Field
          label=""
          accessibilityLabel={t('edit.flour')}
          value={form.flour}
          onChangeText={(v) => set('flour', v)}
          placeholder={t('edit.flourPlaceholder')}
        />
        <QuickText
          items={FLOUR_PRESETS.map((k) => ({ key: k, label: t(`preset.flour.${k}`) }))}
          isUsed={(label) => form.flour.includes(label)}
          onPick={(label) =>
            set(
              'flour',
              form.flour.includes(label)
                ? form.flour
                : form.flour.trim()
                  ? `${form.flour.trim()} + ${label}`
                  : label,
            )
          }
        />
      </SubSection>

      <SubSection title={t('sub.ingredients')} icon="format-list-bulleted">
        {ingredients.rows.length > 0 ? <InfoNote text={t('formula.percentHelp')} /> : null}
        {ingredients.rows.map((r, i) => (
          <IngredientRow
            key={i}
            index={i}
            row={r}
            pct={formula.pct(parseNumber(r.grams))}
            onRename={(name) => ingredients.rename(i, name)}
            onAmount={(grams) => ingredients.update(i, { grams })}
            onKcal={(kcal) => ingredients.update(i, { kcal })}
            onRemove={() => ingredients.remove(i)}
          />
        ))}
        <View style={chipRow}>
          {QUICK_INGREDIENTS.map(({ key, kind }) => (
            <Chip
              key={key}
              icon="add"
              label={t(`ingredient.${key}`)}
              onPress={() => ingredients.add({ name: t(`ingredient.${key}`), grams: '', kind })}
            />
          ))}
          <Chip
            icon="add"
            label={t('edit.otherIngredient')}
            onPress={() => ingredients.add({ name: '', grams: '', kind: 'other' })}
          />
        </View>
        <FormulaTotals formula={formula} nutrition={nutrition} />
      </SubSection>

      <SubSection title={t('sub.hydration')} icon="water-percent">
        <View style={row}>
          <PresetField
            presets={NUMBER_PRESETS.hydration}
            style={{ flex: 1 }}
            label={t('edit.hydration')}
            suffix="%"
            value={form.hydration}
            onChangeText={(v) => set('hydration', v)}
            placeholder={
              formula.hydration !== null
                ? t('formula.computedHydration', { value: formula.hydration })
                : undefined
            }
            keyboardType="decimal-pad"
          />
          <PresetField
            presets={NUMBER_PRESETS.preferment}
            style={{ flex: 1 }}
            label={t('edit.preferment')}
            suffix={t('edit.prefermentSuffix')}
            unit="%"
            value={form.preferment}
            onChangeText={(v) => set('preferment', v)}
            keyboardType="decimal-pad"
          />
        </View>
        <Field
          label={t('edit.starter')}
          value={form.starter}
          onChangeText={(v) => set('starter', v)}
          placeholder={t('edit.starterPlaceholder')}
        />
        <QuickValues
          values={STARTER_PRESETS.map((k) => t(`preset.starter.${k}`))}
          current={form.starter}
          onPick={(v) => set('starter', v)}
        />
      </SubSection>
    </Section>
  );
};
