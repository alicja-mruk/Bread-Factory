import { Ionicons } from '@expo/vector-icons';
import { useState, type ReactNode } from 'react';
import { Pressable } from 'react-native';
import Animated, {
  FadeIn,
  FadeOut,
  LinearTransition,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { AppText, Card, type IconName } from '@/components/ui';
import { useTheme } from '@/lib/theme';

type SectionProps = {
  title: string;
  icon: IconName;
  children: ReactNode;
  defaultOpen?: boolean;
};

export const Section = ({ title, icon, children, defaultOpen = true }: SectionProps) => {
  const { colors } = useTheme();
  const [open, setOpen] = useState(defaultOpen);
  const turn = useSharedValue(defaultOpen ? 1 : 0);
  const chevron = useAnimatedStyle(() => ({ transform: [{ rotate: `${turn.get() * 180}deg` }] }));

  const toggle = () => {
    turn.set(withTiming(open ? 0 : 1, { duration: 220 }));
    setOpen(!open);
  };

  return (
    <Card reveal layout={LinearTransition.duration(240)} style={{ gap: 0, paddingVertical: 4 }}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        onPress={toggle}
        style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 12 }}
      >
        <Ionicons name={icon} size={20} color={colors.primary} />
        <AppText variant="heading" style={{ flex: 1 }}>
          {title}
        </AppText>
        <Animated.View style={chevron}>
          <Ionicons name="chevron-down" size={18} color={colors.textSecondary} />
        </Animated.View>
      </Pressable>
      {open ? (
        <Animated.View
          entering={FadeIn.duration(220)}
          exiting={FadeOut.duration(120)}
          style={{ gap: 20, paddingBottom: 16 }}
        >
          {children}
        </Animated.View>
      ) : null}
    </Card>
  );
};
