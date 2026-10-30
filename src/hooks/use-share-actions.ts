import { useState } from 'react';

import { useI18n } from '@/i18n';
import { notify } from '@/lib/feedback';
import { emailPhoto, savePhoto, sharePhoto } from '@/lib/share';
import type { Bread } from '@/lib/types';

export type ShareAction = 'share' | 'save' | 'email';

/** Share / save / e-mail the currently shown photo, tracking which action is running. */
export const useShareActions = (bread: Bread, photoUrl: string | undefined) => {
  const { t } = useI18n();
  const [busy, setBusy] = useState<ShareAction | null>(null);

  const run = async (name: ShareAction, action: (url: string) => Promise<unknown>) => {
    if (!photoUrl) return notify(t('detail.needPhoto'), t('detail.needPhotoHelp'), 'info');
    setBusy(name);
    try {
      const result = await action(photoUrl);
      if (result === 'gallery') notify(t('detail.savedTitle'), t('detail.savedToGallery'), 'success');
    } catch (e) {
      notify(t('common.error'), (e as Error).message);
    } finally {
      setBusy(null);
    }
  };

  return {
    busy,
    share: () => run('share', (url) => sharePhoto(bread, url)),
    save: () => run('save', (url) => savePhoto(bread, url)),
    email: () => run('email', (url) => emailPhoto(bread, url)),
  };
};
