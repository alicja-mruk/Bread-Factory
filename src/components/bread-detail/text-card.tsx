import { CardTitle } from '@/components/bread-detail/card-title';
import { AppText, Card, type CommunityIconName } from '@/components/ui';

export const TextCard = ({ icon, label, text }: { icon: CommunityIconName; label: string; text: string }) => (
  <Card>
    <CardTitle icon={icon} title={label} />
    <AppText style={{ fontSize: 16, lineHeight: 26 }}>{text}</AppText>
  </Card>
);
