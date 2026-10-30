import { MaterialCommunityIcons } from '@expo/vector-icons';
import { View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import type { CommunityIconName } from '@/components/ui/icons';
import { useTheme } from '@/lib/theme';

type RatingLabelProps = { icon: CommunityIconName; label: string };

/** A row with an icon and a label, used for rating lines (form and detail). */
export const RatingLabel = ({ icon, label }: RatingLabelProps) => {
  const { colors } = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flexShrink: 1 }}>
      <MaterialCommunityIcons name={icon} size={20} color={colors.primary} />
      <AppText>{label}</AppText>
    </View>
  );
};
