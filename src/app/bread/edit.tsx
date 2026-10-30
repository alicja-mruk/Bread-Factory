import { Stack, router, useLocalSearchParams } from 'expo-router';

import { BakeSection } from '@/components/bread-form/bake-section';
import { BasicsSection } from '@/components/bread-form/basics-section';
import { EvaluationSection } from '@/components/bread-form/evaluation-section';
import { FermentationSection } from '@/components/bread-form/fermentation-section';
import { FormulaSection } from '@/components/bread-form/formula-section';
import { PhotosSection } from '@/components/bread-form/photos-section';
import { FormSkeleton } from '@/components/skeleton';
import { Button, IconButton, Screen } from '@/components/ui';
import { useBreadForm } from '@/hooks/use-bread-form';
import { useI18n } from '@/i18n';

const EditBread = () => {
  const { id, copyFrom } = useLocalSearchParams<{ id?: string; copyFrom?: string }>();
  const { t } = useI18n();
  const { loading, saving, form, set, photos, ingredients, formula, nutrition, bakeLoss, save } =
    useBreadForm(id, copyFrom);

  if (loading) {
    return (
      <Screen>
        <FormSkeleton />
      </Screen>
    );
  }

  return (
    <Screen>
      <Stack.Screen
        options={{
          title: id ? t('nav.editBread') : copyFrom ? t('nav.bakeAgain') : t('nav.newBread'),
          headerRight: () => (
            <IconButton icon="close" label={t('common.cancel')} onPress={() => router.back()} />
          ),
        }}
      />
      <PhotosSection photos={photos} />
      <BasicsSection form={form} set={set} />
      <FormulaSection
        form={form}
        set={set}
        ingredients={ingredients}
        formula={formula}
        nutrition={nutrition}
      />
      <FermentationSection form={form} set={set} />
      <BakeSection form={form} set={set} bakeLoss={bakeLoss} />
      <EvaluationSection form={form} set={set} />
      <Button
        label={id ? t('edit.saveChanges') : t('edit.add')}
        icon="checkmark"
        onPress={save}
        loading={saving}
      />
    </Screen>
  );
};

export default EditBread;
