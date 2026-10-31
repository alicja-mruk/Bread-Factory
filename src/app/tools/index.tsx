import { ToolLink } from '@/components/tools/tool-link';
import { Screen } from '@/components/ui';
import { useIsAdmin } from '@/hooks/use-is-admin';
import { useI18n } from '@/i18n';

const Tools = () => {
  const { t } = useI18n();
  const admin = useIsAdmin();

  return (
    <Screen>
      <ToolLink
        href="/tools/planner"
        icon="timer-outline"
        title={t('tools.planner')}
        help={t('tools.plannerHelp')}
      />
      <ToolLink
        href="/tools/shopping"
        icon="cart-outline"
        title={t('tools.shopping')}
        help={t('tools.shoppingHelp')}
      />
      <ToolLink
        href="/stats"
        icon="chart-bar"
        title={t('tools.stats')}
        help={t('tools.statsHelp')}
      />
      <ToolLink
        href="/compare"
        icon="compare-horizontal"
        title={t('tools.compare')}
        help={t('tools.compareHelp')}
      />
      <ToolLink
        href="/tools/water"
        icon="thermometer-water"
        title={t('tools.water')}
        help={t('tools.waterHelp')}
      />
      <ToolLink
        href="/starters"
        icon="flask-outline"
        title={t('tools.starters')}
        help={t('tools.startersHelp')}
      />
      <ToolLink
        href="/community"
        icon="account-group-outline"
        title={t('tools.community')}
        help={t('tools.communityHelp')}
      />
      {admin ? (
        <ToolLink
          href="/admin"
          icon="shield-account-outline"
          title={t('tools.admin')}
          help={t('tools.adminHelp')}
        />
      ) : null}
    </Screen>
  );
};

export default Tools;
