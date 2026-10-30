import { View } from 'react-native';

import { Button } from '@/components/ui';
import { useShareActions } from '@/hooks/use-share-actions';
import { useI18n } from '@/i18n';
import type { Bread } from '@/lib/types';

/** Share / save / e-mail buttons for the photo that is currently shown. */
export const ShareActions = ({ bread, photoUrl }: { bread: Bread; photoUrl: string | undefined }) => {
  const { t } = useI18n();
  const { busy, share, save, email } = useShareActions(bread, photoUrl);

  return (
    <View style={{ flexDirection: 'row', gap: 8 }}>
      <Button
        style={{ flex: 1, paddingHorizontal: 8 }}
        icon="share-social"
        label={t('detail.share')}
        loading={busy === 'share'}
        onPress={share}
      />
      <Button
        style={{ flex: 1, paddingHorizontal: 8 }}
        variant="secondary"
        icon="download-outline"
        label={t('detail.save')}
        loading={busy === 'save'}
        onPress={save}
      />
      <Button
        style={{ flex: 1, paddingHorizontal: 8 }}
        variant="secondary"
        icon="mail-outline"
        label={t('detail.email')}
        loading={busy === 'email'}
        onPress={email}
      />
    </View>
  );
};
