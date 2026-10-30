import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { ReactNode } from 'react';
import { View } from 'react-native';

import { AppText, Divider, type CommunityIconName } from '@/components/ui';
import { useTheme } from '@/lib/theme';

type SubSectionProps = {
  title?: string;
  icon?: CommunityIconName;
  first?: boolean;
  children: ReactNode;
};

export const SubSection = ({ title, icon, first, children }: SubSectionProps) => {
  const { colors } = useTheme();

  return (
    <View style={{ gap: 16 }}>
      {first ? null : <Divider />}
      {title ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          {icon ? <MaterialCommunityIcons name={icon} size={18} color={colors.primary} /> : null}
          <AppText variant="heading" style={{ fontSize: 17 }}>
            {title}
          </AppText>
        </View>
      ) : null}
      {children}
    </View>
  );
};
