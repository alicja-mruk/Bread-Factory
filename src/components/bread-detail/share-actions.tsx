import { View } from 'react-native';

import { Button } from '@/components/ui';
import { useShareActions } from '@/hooks/use-share-actions';
import { useI18n } from '@/i18n';
import type { Bread } from '@/lib/types';

type ShareActionsProps = { bread: Bread; photoUrl: string | undefined };

export const ShareActions = ({ bread, photoUrl }: ShareActionsProps) => {
  const { t } = useI18n();
  const { busy, share, save, poster } = useShareActions(bread, photoUrl);

  return (
    <View style={{ flexDirection: 'row', gap: 8 }}>
      {poster}
      <Button
        style={{ flex: 1 }}
        icon="share-social"
        label={t('detail.share')}
        loading={busy === 'share'}
        onPress={share}
      />
      <Button
        style={{ flex: 1 }}
        variant="secondary"
        icon="download-outline"
        label={t('detail.save')}
        loading={busy === 'save'}
        onPress={save}
      />
    </View>
  );
};
