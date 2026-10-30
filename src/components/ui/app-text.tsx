import { StyleSheet, Text, type TextProps } from 'react-native';

import { Font, bodyFont } from '@/constants/fonts';
import { useTheme } from '@/lib/theme';

type AppTextProps = TextProps & {
  variant?: 'display' | 'title' | 'heading' | 'body' | 'small' | 'label';
  secondary?: boolean;
};

export const AppText = ({ variant = 'body', secondary, style, ...rest }: AppTextProps) => {
  const { colors } = useTheme();
  const weight = StyleSheet.flatten(style)?.fontWeight;
  const family =
    variant === 'display' || variant === 'title'
      ? Font.display
      : variant === 'heading'
        ? Font.displaySemibold
        : variant === 'label'
          ? Font.semibold
          : bodyFont(weight);
  return (
    <Text
      {...rest}
      style={[
        { color: secondary ? colors.textSecondary : colors.text },
        textStyles[variant],
        style,
        // One font family per weight, so the CSS weight must not be applied on top.
        { fontFamily: family, fontWeight: 'normal' },
      ]}
    />
  );
};

const textStyles = StyleSheet.create({
  display: { fontSize: 40, lineHeight: 46, letterSpacing: -0.8 },
  title: { fontSize: 28, letterSpacing: -0.4 },
  heading: { fontSize: 18 },
  body: { fontSize: 16, lineHeight: 24 },
  small: { fontSize: 14, lineHeight: 20 },
  label: { fontSize: 13, letterSpacing: 0.4, textTransform: 'uppercase' },
});
