import { View } from 'react-native';

import { AppText, BreadIcon } from '@/components/ui';
import { Spacing } from '@/constants/theme';

type EmptyStateProps = {
  title: string;
  help: string;
  icon?: 'baguette' | 'bread-slice-outline';
};

export const EmptyState = ({ title, help, icon = 'baguette' }: EmptyStateProps) => (
  <View style={{ alignItems: 'center', padding: Spacing.xl, gap: 8 }}>
    <BreadIcon size={56} name={icon} />
    <AppText variant="heading">{title}</AppText>
    <AppText secondary style={{ textAlign: 'center' }}>
      {help}
    </AppText>
  </View>
);
