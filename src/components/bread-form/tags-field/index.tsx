import { useState } from 'react';
import { View } from 'react-native';

import { chipRow } from '@/components/bread-form/styles';
import { AppText, Chip, Field } from '@/components/ui';
import { useI18n } from '@/i18n';
import { addTag, removeTag } from '@/lib/tags';

const SUGGESTIONS = ['everyday', 'holiday', 'repeat', 'experiment'] as const;

type TagsFieldProps = { tags: string[]; onChange: (tags: string[]) => void };

export const TagsField = ({ tags, onChange }: TagsFieldProps) => {
  const { t } = useI18n();
  const [draft, setDraft] = useState('');

  const commit = (value: string) => {
    onChange(addTag(tags, value));
    setDraft('');
  };

  return (
    <View style={{ gap: 10 }}>
      <AppText variant="label" secondary>
        {t('tags.label')}
      </AppText>
      {tags.length > 0 ? (
        <View style={chipRow}>
          {tags.map((tag) => (
            <Chip
              key={tag}
              selected
              icon="close"
              label={tag}
              onPress={() => onChange(removeTag(tags, tag))}
            />
          ))}
        </View>
      ) : null}
      <Field
        label=""
        accessibilityLabel={t('tags.label')}
        value={draft}
        onChangeText={setDraft}
        onSubmitEditing={() => commit(draft)}
        returnKeyType="done"
        placeholder={t('tags.placeholder')}
      />
      <View style={chipRow}>
        {SUGGESTIONS.filter((key) => !tags.includes(t(`tags.${key}`))).map((key) => (
          <Chip
            key={key}
            icon="add"
            label={t(`tags.${key}`)}
            onPress={() => commit(t(`tags.${key}`))}
          />
        ))}
      </View>
    </View>
  );
};
