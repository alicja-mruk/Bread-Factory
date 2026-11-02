import { useEffect } from 'react';
import {
  StyleSheet,
  View,
  type DimensionValue,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { BreadIcon } from '@/components/ui';
import { MaxContentWidth, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/lib/theme';

const usePulse = () => {
  const pulse = useSharedValue(0.45);
  useEffect(() => {
    pulse.set(
      withRepeat(
        withSequence(withTiming(1, { duration: 750 }), withTiming(0.45, { duration: 750 })),
        -1,
      ),
    );
  }, [pulse]);

  return useAnimatedStyle(() => ({ opacity: pulse.get() }));
};

type SkeletonProps = {
  width?: DimensionValue;
  height: number;
  radius?: number;
  style?: StyleProp<ViewStyle>;
};

export const Skeleton = ({ width = '100%', height, radius = Radius.sm, style }: SkeletonProps) => {
  const { colors } = useTheme();
  const pulse = usePulse();

  return (
    <Animated.View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[
        { width, height, borderRadius: radius, backgroundColor: colors.border },
        style,
        pulse,
      ]}
    />
  );
};

type BreadGridSkeletonProps = { columns: number; cardWidth: number; count?: number };

export const BreadGridSkeleton = ({ columns, cardWidth, count = 6 }: BreadGridSkeletonProps) => {
  const { colors, cardShadow } = useTheme();

  return (
    <View style={styles.grid}>
      {Array.from({ length: Math.max(count, columns) }, (_, i) => (
        <View
          key={i}
          style={[
            styles.card,
            { width: cardWidth, backgroundColor: colors.surface, boxShadow: cardShadow },
          ]}
        >
          <Skeleton height={cardWidth >= 240 ? (cardWidth * 3) / 4 : cardWidth} radius={0} />
          <View style={{ padding: 12, gap: 8 }}>
            <Skeleton height={16} width="75%" />
            <Skeleton height={12} width="50%" />
            <Skeleton height={12} width="35%" />
          </View>
        </View>
      ))}
    </View>
  );
};

type DetailSkeletonProps = { width: number };

export const DetailSkeleton = ({ width }: DetailSkeletonProps) => {
  const photo = Math.min(width, MaxContentWidth);

  return (
    <View style={{ alignItems: 'center' }}>
      <Skeleton width={photo} height={photo} radius={0} />
      <View style={{ width: photo, padding: Spacing.md, gap: Spacing.md }}>
        <Skeleton height={32} width="60%" />
        <Skeleton height={18} width="30%" />
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {[0, 1, 2].map((i) => (
            <Skeleton
              key={i}
              height={48}
              radius={Radius.pill}
              style={{ flex: 1, width: undefined }}
            />
          ))}
        </View>
        <Skeleton height={150} radius={Radius.md} />
        <Skeleton height={110} radius={Radius.md} />
      </View>
    </View>
  );
};

export const FormSkeleton = () => (
  <View style={{ gap: Spacing.md }}>
    <Skeleton height={150} radius={Radius.md} />
    {[0, 1, 2, 3].map((i) => (
      <View key={i} style={{ gap: 8 }}>
        <Skeleton height={12} width={90} />
        <Skeleton height={44} />
      </View>
    ))}
  </View>
);

export const PulsingBread = () => {
  const pulse = usePulse();

  return (
    <Animated.View style={pulse}>
      <BreadIcon size={64} />
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, paddingHorizontal: Spacing.md },
  card: { borderRadius: Radius.md, overflow: 'hidden' },
});
