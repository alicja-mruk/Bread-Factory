import { MaterialCommunityIcons } from '@expo/vector-icons';
import { View } from 'react-native';

import { AppText, type CommunityIconName } from '@/components/ui';
import { useTheme } from '@/lib/theme';

export const CardTitle = ({ icon, title }: { icon: CommunityIconName; title: string }) => {
  const { colors } = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 4 }}>
      <MaterialCommunityIcons name={icon} size={22} color={colors.primary} />
      <AppText variant="heading" style={{ fontSize: 20 }}>
        {title}
      </AppText>
    </View>
  );
};
