import { Ionicons } from '@expo/vector-icons';
import { View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { useTheme } from '@/lib/theme';

type InfoNoteProps = { text: string };

export const InfoNote = ({ text }: InfoNoteProps) => {
  const { colors } = useTheme();

  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 8 }}>
      <Ionicons name="information-circle-outline" size={18} color={colors.primary} />
      <AppText variant="small" secondary style={{ flex: 1 }}>
        {text}
      </AppText>
    </View>
  );
};
