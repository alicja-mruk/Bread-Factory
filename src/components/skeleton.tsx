import { useEffect, useState } from 'react';
import { Animated, StyleSheet, View, type DimensionValue, type StyleProp, type ViewStyle } from 'react-native';

import { BreadIcon } from '@/components/ui';
import { MaxContentWidth, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/lib/theme';

const usePulse = () => {
  const [pulse] = useState(() => new Animated.Value(0.45));
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 750, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0.45, duration: 750, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [pulse]);
  return pulse;
};

/** A pulsing placeholder block. */
export const Skeleton = ({
  width = '100%',
  height,
  radius = Radius.sm,
  style,
}: {
  width?: DimensionValue;
  height: number;
  radius?: number;
  style?: StyleProp<ViewStyle>;
}) => {
  const { colors } = useTheme();
  const pulse = usePulse();
  return (
    <Animated.View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[{ width, height, borderRadius: radius, backgroundColor: colors.border, opacity: pulse }, style]}
    />
  );
};

/** Placeholder for the home grid: cards shaped like the real ones. */
export const BreadGridSkeleton = ({ columns, cardWidth, count = 6 }: { columns: number; cardWidth: number; count?: number }) => {
  const { colors } = useTheme();
  return (
    <View style={styles.grid}>
      {Array.from({ length: Math.max(count, columns) }, (_, i) => (
        <View
          key={i}
          style={[styles.card, { width: cardWidth, backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Skeleton height={cardWidth} radius={0} />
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

/** Placeholder for the bread detail screen. */
export const DetailSkeleton = ({ width }: { width: number }) => {
  const photo = Math.min(width, MaxContentWidth);
  return (
    <View style={{ alignItems: 'center' }}>
      <Skeleton width={photo} height={photo} radius={0} />
      <View style={{ width: photo, padding: Spacing.md, gap: Spacing.md }}>
        <Skeleton height={32} width="60%" />
        <Skeleton height={18} width="30%" />
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} height={48} radius={Radius.pill} style={{ flex: 1, width: undefined }} />
          ))}
        </View>
        <Skeleton height={150} radius={Radius.md} />
        <Skeleton height={110} radius={Radius.md} />
      </View>
    </View>
  );
};

/** Placeholder for the add/edit form while an existing bread loads. */
export const FormSkeleton = () => <View style={{ gap: Spacing.md }}>
      <Skeleton height={150} radius={Radius.md} />
      {[0, 1, 2, 3].map((i) => (
        <View key={i} style={{ gap: 8 }}>
          <Skeleton height={12} width={90} />
          <Skeleton height={44} />
        </View>
      ))}
    </View>;

/** Shown while the app decides whether you are signed in (no layout is known yet). */
export const PulsingBread = () => {
  const pulse = usePulse();
  return (
    <Animated.View style={{ opacity: pulse }}>
      <BreadIcon size={64} />
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, paddingHorizontal: Spacing.md },
  card: { borderRadius: Radius.md, borderWidth: StyleSheet.hairlineWidth, overflow: 'hidden' },
});
