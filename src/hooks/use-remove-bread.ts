import { router } from 'expo-router';

import { useI18n } from '@/i18n';
import { useDeleteBread } from '@/api/breads';
import { confirm, notify } from '@/lib/feedback';
import type { Bread } from '@/lib/types';

export const useRemoveBread = () => {
  const { t } = useI18n();
  const deleteBread = useDeleteBread();

  return async (bread: Bread) => {
    if (
      !(await confirm(
        t('detail.deleteTitle'),
        t('detail.deleteMessage', { title: bread.title }),
        t('common.delete'),
      ))
    )
      return;
    try {
      await deleteBread(bread);
      router.back();
    } catch (e) {
      notify(t('detail.deleteFailed'), (e as Error).message);
    }
  };
};
