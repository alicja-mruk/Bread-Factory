import { RatingRow } from '@/components/bread-form/rating-row';
import { Section } from '@/components/section';
import { AppText, Field } from '@/components/ui';
import { useI18n } from '@/i18n';
import type { Form, SetField } from '@/lib/bread-form';

export const EvaluationSection = ({ form, set }: { form: Form; set: SetField }) => {
  const { t } = useI18n();
  return (
    <Section title={t('section.evaluation')} icon="star-outline">
      <AppText variant="small" secondary>
        {t('edit.ratingHelp')}
      </AppText>
      <RatingRow kind="overall" label={t('edit.ratingOverall')} value={form.rating} onChange={(v) => set('rating', v)} size={28} />
      <RatingRow kind="crust" label={t('edit.ratingCrust')} value={form.crust} onChange={(v) => set('crust', v)} />
      <RatingRow kind="spring" label={t('edit.ratingSpring')} value={form.spring} onChange={(v) => set('spring', v)} />
      <RatingRow kind="crumb" label={t('edit.ratingCrumb')} value={form.crumb} onChange={(v) => set('crumb', v)} />
      <RatingRow kind="aroma" label={t('edit.ratingAroma')} value={form.aroma} onChange={(v) => set('aroma', v)} />
      <RatingRow kind="flavor" label={t('edit.ratingFlavor')} value={form.flavor} onChange={(v) => set('flavor', v)} />
      <Field label={t('edit.notes')} value={form.notes} onChangeText={(v) => set('notes', v)} multiline placeholder={t('edit.notesPlaceholder')} />
    </Section>
  );
};
