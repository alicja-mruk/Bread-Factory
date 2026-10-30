import { View } from 'react-native';

import { Button } from '@/components/ui';
import { useShareActions } from '@/hooks/use-share-actions';
import { useI18n } from '@/i18n';
import type { Bread } from '@/lib/types';

export const ShareActions = ({ bread, photoUrl }: { bread: Bread; photoUrl: string | undefined }) => {
  const { t } = useI18n();
  const { busy, share, save, email } = useShareActions(bread, photoUrl);

  return (
    <View style={{ flexDirection: 'row', gap: 8 }}>
      <Button
        compact
        style={{ flex: 1.35 }}
        icon="share-social"
        label={t('detail.share')}
        loading={busy === 'share'}
        onPress={share}
      />
      <Button
        compact
        style={{ flex: 1 }}
        variant="secondary"
        icon="download-outline"
        label={t('detail.save')}
        loading={busy === 'save'}
        onPress={save}
      />
      <Button
        compact
        style={{ flex: 1 }}
        variant="secondary"
        icon="mail-outline"
        label={t('detail.email')}
        loading={busy === 'email'}
        onPress={email}
      />
    </View>
  );
};
