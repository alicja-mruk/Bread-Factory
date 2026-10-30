import { Ionicons } from '@expo/vector-icons';
import { Pressable, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { useI18n } from '@/i18n';
import { useTheme } from '@/lib/theme';

type StarsProps = {
  value: number | null;
  onChange?: (v: number | null) => void;
  size?: number;
};

type StarProps = { filled: boolean; size: number; label?: string; onPress?: () => void };

const Star = ({ filled, size, label, onPress }: StarProps) => {
  const { colors } = useTheme();
  const scale = useSharedValue(1);
  const animated = useAnimatedStyle(() => ({ transform: [{ scale: scale.get() }] }));
  const icon = (
    <Animated.View style={animated}>
      <Ionicons
        name={filled ? 'star' : 'star-outline'}
        size={size}
        color={filled ? colors.star : colors.border}
      />
    </Animated.View>
  );
  if (!onPress) return <View>{icon}</View>;

  return (
    <Pressable
      hitSlop={4}
      accessibilityLabel={label}
      onPress={() => {
        scale.set(
          withSequence(withTiming(1.15, { duration: 90 }), withTiming(1, { duration: 130 })),
        );
        onPress();
      }}
    >
      {icon}
    </Pressable>
  );
};

export const Stars = ({ value, onChange, size = 18 }: StarsProps) => {
  const { t } = useI18n();

  return (
    <View style={{ flexDirection: 'row', gap: 2 }}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          filled={(value ?? 0) >= n}
          size={size}
          label={onChange ? t('common.stars', { n }) : undefined}
          onPress={onChange ? () => onChange(value === n ? null : n) : undefined}
        />
      ))}
    </View>
  );
};
