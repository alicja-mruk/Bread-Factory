import { BreadFeed } from '@/components/community/bread-feed';
import { useI18n } from '@/i18n';
import { listShared } from '@/lib/breads';
import { queryKeys } from '@/api/query';

const Community = () => {
  const { t } = useI18n();

  return (
    <BreadFeed
      queryKey={queryKeys.shared}
      load={listShared}
      emptyTitle={t('community.empty')}
      emptyHelp={t('community.emptyHelp')}
    />
  );
};

export default Community;
