import { AppText, Card } from '@/components/ui';
import { Radius } from '@/constants/theme';

/** A titled block of free text (process, notes). */
export const TextCard = ({ label, text }: { label: string; text: string }) => (
  <Card style={{ borderRadius: Radius.md }}>
    <AppText variant="label" secondary>
      {label}
    </AppText>
    <AppText>{text}</AppText>
  </Card>
);
