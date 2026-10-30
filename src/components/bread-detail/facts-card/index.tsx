import { CardTitle } from '@/components/bread-detail/card-title';
import { FactRows } from '@/components/bread-detail/fact-rows';
import { Card, type CommunityIconName } from '@/components/ui';
import type { Fact } from '@/lib/bread-facts';

type FactsCardProps = { title: string | null; titleIcon?: CommunityIconName; facts: Fact[] };

export const FactsCard = ({ title, titleIcon = 'information-outline', facts }: FactsCardProps) => {
  const rows = facts.filter((f) => f.value);
  if (rows.length === 0) return null;

  return (
    <Card reveal style={{ gap: 0 }}>
      {title ? <CardTitle icon={titleIcon} title={title} /> : null}
      <FactRows facts={rows} />
    </Card>
  );
};
