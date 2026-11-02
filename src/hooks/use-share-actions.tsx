import { useState } from 'react';
import { Platform } from 'react-native';

import { useSharePoster } from '@/hooks/use-share-poster';
import { useI18n } from '@/i18n';
import { trackEvent } from '@/lib/analytics';
import { notify } from '@/lib/feedback';
import { posterContent, savePhoto, sharePhoto } from '@/lib/share';
import type { Bread } from '@/lib/types';

export type ShareAction = 'share' | 'save';

export const useShareActions = (bread: Bread, photoUrl: string | undefined) => {
  const { t } = useI18n();
  const [busy, setBusy] = useState<ShareAction | null>(null);
  const { capture, poster } = useSharePoster(posterContent(bread), photoUrl);

  const run = async (name: ShareAction, action: (url: string) => Promise<unknown>) => {
    if (!photoUrl) return notify(t('detail.needPhoto'), t('detail.needPhotoHelp'), 'info');
    setBusy(name);
    try {
      const result = await action(photoUrl);
      trackEvent('share_photo', { action: name });
      if (result === 'gallery')
        notify(t('detail.savedTitle'), t('detail.savedToGallery'), 'success');
    } catch (e) {
      notify(t('common.error'), (e as Error).message);
    } finally {
      setBusy(null);
    }
  };

  return {
    busy,
    poster,
    share: () =>
      run('share', async (url) =>
        sharePhoto(bread, url, Platform.OS === 'web' ? undefined : await capture()),
      ),
    save: () => run('save', (url) => savePhoto(bread, url)),
  };
};
