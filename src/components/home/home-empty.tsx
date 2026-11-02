import { EmptyState } from '@/components/empty-state';
import { useI18n } from '@/i18n';

type HomeEmptyProps = {
  error: string | null;
  query: string;
  help?: string;
};

export const HomeEmpty = ({ error, query, help }: HomeEmptyProps) => {
  const { t } = useI18n();

  return (
    <EmptyState
      icon={error ? 'bread-slice-outline' : 'baguette'}
      title={error ? t('home.loadFailed') : query ? t('home.noResultsTitle') : t('home.emptyTitle')}
      help={error ?? (query ? t('home.noResultsHelp') : (help ?? t('home.emptyHelp')))}
    />
  );
};
