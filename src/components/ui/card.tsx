import type { ComponentProps, ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/lib/theme';

type CardProps = {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  reveal?: boolean;
  layout?: ComponentProps<typeof Animated.View>['layout'];
};

export const Divider = () => {
  const { colors } = useTheme();

  return (
    <View
      style={{
        height: StyleSheet.hairlineWidth,
        backgroundColor: colors.border,
        alignSelf: 'stretch',
      }}
    />
  );
};

export const Card = ({ children, style, reveal, layout }: CardProps) => {
  const { colors } = useTheme();

  return (
    <Animated.View
      entering={reveal ? FadeInDown.duration(380) : undefined}
      layout={layout}
      style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }, style]}
    >
      {children}
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  card: { borderRadius: Radius.md, borderWidth: 1, padding: Spacing.md, gap: Spacing.sm },
});
