import { CardTitle } from '@/components/bread-detail/card-title';
import { AppText, Card, type CommunityIconName } from '@/components/ui';

type TextCardProps = { icon: CommunityIconName; label: string; text: string };

export const TextCard = ({ icon, label, text }: TextCardProps) => (
  <Card>
    <CardTitle icon={icon} title={label} />
    <AppText style={{ fontSize: 16, lineHeight: 26 }}>{text}</AppText>
  </Card>
);
