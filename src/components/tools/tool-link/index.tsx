import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { router, type Href } from 'expo-router';
import { View } from 'react-native';

import { PressableScale } from '@/components/motion/pressable-scale';
import { AppText, Card, type CommunityIconName } from '@/components/ui';
import { useTheme } from '@/lib/theme';

type ToolLinkProps = { href: Href; icon: CommunityIconName; title: string; help: string };

export const ToolLink = ({ href, icon, title, help }: ToolLinkProps) => {
  const { colors } = useTheme();

  return (
    <PressableScale
      accessibilityRole="link"
      accessibilityLabel={title}
      onPress={() => router.push(href)}
    >
      <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        <View
          style={{
            width: 44,
            height: 44,
            borderRadius: 22,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: colors.surfaceAlt,
          }}
        >
          <MaterialCommunityIcons name={icon} size={24} color={colors.primary} />
        </View>
        <View style={{ flex: 1 }}>
          <AppText variant="heading" style={{ fontSize: 17 }}>
            {title}
          </AppText>
          <AppText secondary style={{ fontSize: 14 }}>
            {help}
          </AppText>
        </View>
        <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
      </Card>
    </PressableScale>
  );
};
