import { BreadFeed } from '@/components/community/bread-feed';
import { useI18n } from '@/i18n';
import { listAllOthers } from '@/lib/breads';

const Admin = () => {
  const { t } = useI18n();

  return (
    <BreadFeed
      grouped
      load={listAllOthers}
      emptyTitle={t('admin.empty')}
      emptyHelp={t('admin.emptyHelp')}
    />
  );
};

export default Admin;
