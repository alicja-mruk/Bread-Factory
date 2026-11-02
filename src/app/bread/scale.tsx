import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { ScaleControls } from '@/components/scale/scale-controls';
import { ScaledList } from '@/components/scale/scaled-list';
import { FormSkeleton } from '@/components/skeleton';
import { AppText, Button, Card, InfoNote, Screen } from '@/components/ui';
import { useBread, useSaveBread } from '@/api/breads';
import { useI18n } from '@/i18n';
import { copyBreadInput } from '@/lib/bread-copy';
import { trackEvent } from '@/lib/analytics';
import { notify } from '@/lib/feedback';
import { parseNumber } from '@/lib/format';
import { analyzeFormula } from '@/lib/formula';
import { analyzeNutrition } from '@/lib/nutrition';
import { factorForTarget, roundGrams, scaleIngredients, totalGrams } from '@/lib/scale';

const ScaleRecipe = () => {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t } = useI18n();
  const { bread } = useBread(id);
  const [target, setTarget] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const saveBread = useSaveBread();

  if (!bread) {
    return (
      <Screen>
        <FormSkeleton />
      </Screen>
    );
  }

  const baseGrams = totalGrams(bread.ingredients);
  const targetText = target ?? String(roundGrams(bread.dough_weight_g ?? baseGrams));
  const targetG = parseNumber(targetText) ?? 0;
  const factor = factorForTarget(bread.ingredients, targetG);
  const scaled = factor ? scaleIngredients(bread.ingredients, factor) : bread.ingredients;
  const formula = analyzeFormula(scaled);
  const nutrition = analyzeNutrition(scaled, null, targetG || null);

  const saveCopy = async () => {
    setSaving(true);
    try {
      const newId = await saveBread({
        input: copyBreadInput(bread, { ingredients: scaled, doughWeightG: Math.round(targetG) }),
        keptPhotos: [],
        newPhotos: [],
      });
      trackEvent('scale_saved', { factor_pct: Math.round((factor ?? 1) * 100) });
      router.replace({ pathname: '/bread/[id]', params: { id: newId } });
    } catch (e) {
      notify(t('edit.saveFailed'), (e as Error).message);
    } finally {
      setSaving(false);
    }
  };

  if (baseGrams <= 0) {
    return (
      <Screen>
        <InfoNote text={t('scale.empty')} />
      </Screen>
    );
  }

  return (
    <Screen>
      <AppText variant="title" style={{ fontSize: 24 }}>
        {bread.title}
      </AppText>
      <Card>
        <ScaleControls
          target={targetText}
          baseGrams={baseGrams}
          factor={factor}
          onTarget={setTarget}
        />
      </Card>
      <Card style={{ gap: 0 }}>
        <ScaledList original={bread.ingredients} scaled={scaled} />
      </Card>
      <Card>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <AppText secondary>{t('formula.totalFlour')}</AppText>
          <AppText style={{ fontWeight: '700' }}>{formula.flour} g</AppText>
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <AppText secondary>{t('formula.totalWater')}</AppText>
          <AppText style={{ fontWeight: '700' }}>{formula.water} g</AppText>
        </View>
        {nutrition ? (
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <AppText secondary>{t('formula.calories')}</AppText>
            <AppText style={{ fontWeight: '700' }}>
              {t('nutrition.kcal', { value: nutrition.totalKcal })}
            </AppText>
          </View>
        ) : null}
      </Card>
      <Button
        icon="copy-outline"
        label={t('scale.save')}
        onPress={saveCopy}
        loading={saving}
        disabled={!factor}
      />
    </Screen>
  );
};

export default ScaleRecipe;
