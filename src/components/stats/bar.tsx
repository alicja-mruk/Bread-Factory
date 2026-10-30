import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { AppText } from '@/components/ui';
import { useTheme } from '@/lib/theme';

type BarProps = { label: string; value: number; max: number; display?: string };

export const Bar = ({ label, value, max, display }: BarProps) => {
  const { colors } = useTheme();
  const progress = useSharedValue(0);
  const ratio = max > 0 ? value / max : 0;

  useEffect(() => {
    progress.set(withTiming(ratio, { duration: 450 }));
  }, [progress, ratio]);

  const fill = useAnimatedStyle(() => ({ width: `${progress.get() * 100}%` }));

  return (
    <View style={{ gap: 6 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12 }}>
        <AppText style={{ flexShrink: 1, fontSize: 15 }}>{label}</AppText>
        <AppText style={{ fontWeight: '700', fontSize: 15 }}>{display ?? value}</AppText>
      </View>
      <View
        style={{
          width: '100%',
          height: 10,
          borderRadius: 5,
          backgroundColor: colors.surfaceAlt,
          overflow: 'hidden',
        }}
      >
        <Animated.View
          style={[{ height: 10, borderRadius: 5, backgroundColor: colors.primary }, fill]}
        />
      </View>
    </View>
  );
};
