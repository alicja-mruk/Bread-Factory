import { RatingRow } from '@/components/bread-form/rating-row';
import { SubSection } from '@/components/bread-form/sub-section';
import { Section } from '@/components/section';
import { AppText, Field, InfoNote } from '@/components/ui';
import { useI18n } from '@/i18n';
import type { Form, SetField } from '@/lib/bread-form';

type EvaluationSectionProps = { form: Form; set: SetField };

export const EvaluationSection = ({ form, set }: EvaluationSectionProps) => {
  const { t } = useI18n();

  return (
    <Section title={t('section.evaluation')} icon="star-outline">
      <SubSection first title={t('sub.scores')} icon="star-outline">
        <AppText variant="small" secondary>
          {t('edit.ratingHelp')}
        </AppText>
        <InfoNote text={t('edit.ratingLater')} />
        <RatingRow
          kind="overall"
          label={t('edit.ratingOverall')}
          value={form.rating}
          onChange={(v) => set('rating', v)}
          size={28}
        />
        <RatingRow
          kind="crust"
          label={t('edit.ratingCrust')}
          value={form.crust}
          onChange={(v) => set('crust', v)}
        />
        <RatingRow
          kind="spring"
          label={t('edit.ratingSpring')}
          value={form.spring}
          onChange={(v) => set('spring', v)}
        />
        <RatingRow
          kind="crumb"
          label={t('edit.ratingCrumb')}
          value={form.crumb}
          onChange={(v) => set('crumb', v)}
        />
        <RatingRow
          kind="aroma"
          label={t('edit.ratingAroma')}
          value={form.aroma}
          onChange={(v) => set('aroma', v)}
        />
        <RatingRow
          kind="flavor"
          label={t('edit.ratingFlavor')}
          value={form.flavor}
          onChange={(v) => set('flavor', v)}
        />
      </SubSection>

      <SubSection>
        <Field
          label={t('edit.notes')}
          value={form.notes}
          onChangeText={(v) => set('notes', v)}
          multiline
          placeholder={t('edit.notesPlaceholder')}
        />
      </SubSection>
    </Section>
  );
};
