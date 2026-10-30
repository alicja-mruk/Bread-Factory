import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import type { ComponentProps, ReactNode } from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type TextProps,
  type ViewStyle,
} from 'react-native';

import { Font, bodyFont } from '@/constants/fonts';
import { MaxContentWidth, Radius, Spacing } from '@/constants/theme';
import { useI18n } from '@/i18n';
import { useTheme } from '@/lib/theme';

export type IconName = ComponentProps<typeof Ionicons>['name'];

export { confirm, notify } from '@/lib/feedback';

export function Screen({
  children,
  scroll = true,
  padded = true,
}: {
  children: ReactNode;
  scroll?: boolean;
  padded?: boolean;
}) {
  const { colors } = useTheme();
  const inner = (
    <View style={[styles.content, padded && { padding: Spacing.md }]}>{children}</View>
  );
  return scroll ? (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={styles.scroll}
      keyboardShouldPersistTaps="handled"
      contentInsetAdjustmentBehavior="automatic">
      {inner}
    </ScrollView>
  ) : (
    <View style={{ flex: 1, backgroundColor: colors.background }}>{inner}</View>
  );
}

export function AppText({
  variant = 'body',
  secondary,
  style,
  ...rest
}: TextProps & { variant?: 'display' | 'title' | 'heading' | 'body' | 'small' | 'label'; secondary?: boolean }) {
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
}

/** Bread icon from the Material Community set, used wherever there is no photo. */
export function BreadIcon({
  size = 40,
  color,
  name = 'bread-slice',
}: {
  size?: number;
  color?: string;
  name?: 'bread-slice' | 'bread-slice-outline' | 'baguette';
}) {
  const { colors } = useTheme();
  return <MaterialCommunityIcons name={name} size={size} color={color ?? colors.primary} />;
}

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }, style]}>
      {children}
    </View>
  );
}

export function Button({
  label,
  onPress,
  icon,
  variant = 'primary',
  loading,
  disabled,
  style,
}: {
  label: string;
  onPress: () => void;
  icon?: IconName;
  variant?: 'primary' | 'secondary' | 'danger';
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const { colors } = useTheme();
  const bg = variant === 'primary' ? colors.primary : variant === 'danger' ? 'transparent' : colors.surfaceAlt;
  const fg = variant === 'primary' ? colors.onPrimary : variant === 'danger' ? colors.danger : colors.text;
  const inactive = disabled || loading;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={inactive}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: bg, opacity: inactive ? 0.5 : pressed ? 0.8 : 1 },
        variant === 'danger' && { borderWidth: 1, borderColor: colors.danger },
        style,
      ]}>
      {loading ? (
        <ActivityIndicator color={fg} />
      ) : (
        <>
          {icon ? <Ionicons name={icon} size={18} color={fg} /> : null}
          <Text style={{ color: fg, fontFamily: Font.semibold, fontSize: 16 }}>{label}</Text>
        </>
      )}
    </Pressable>
  );
}

export function IconButton({
  icon,
  onPress,
  label,
  color,
  size = 22,
}: {
  icon: IconName;
  onPress: () => void;
  label: string;
  color?: string;
  size?: number;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      hitSlop={8}
      onPress={onPress}
      style={({ pressed }) => [styles.iconButton, { opacity: pressed ? 0.6 : 1 }]}>
      <Ionicons name={icon} size={size} color={color ?? colors.text} />
    </Pressable>
  );
}

export function Field({
  label,
  suffix,
  icon,
  right,
  multiline,
  style,
  ...rest
}: TextInputProps & { label: string; suffix?: string; icon?: IconName; right?: ReactNode }) {
  const { colors } = useTheme();
  return (
    <View style={[{ gap: 6 }, style as StyleProp<ViewStyle>]}>
      <AppText variant="label" secondary>
        {label}
      </AppText>
      <View
        style={[
          styles.inputWrap,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}>
        {icon ? <Ionicons name={icon} size={18} color={colors.textSecondary} style={{ marginRight: 10 }} /> : null}
        <TextInput
          {...rest}
          multiline={multiline}
          placeholderTextColor={colors.textSecondary}
          style={[
            styles.input,
            { color: colors.text, fontFamily: Font.regular },
            multiline && { minHeight: 96, textAlignVertical: 'top' },
            Platform.OS === 'web' && ({ outlineStyle: 'none' } as object),
          ]}
        />
        {suffix ? (
          <AppText secondary style={{ marginLeft: 6 }}>
            {suffix}
          </AppText>
        ) : null}
        {right}
      </View>
    </View>
  );
}

export function Stars({
  value,
  onChange,
  size = 18,
}: {
  value: number | null;
  onChange?: (v: number | null) => void;
  size?: number;
}) {
  const { colors } = useTheme();
  const { t } = useI18n();
  return (
    <View style={{ flexDirection: 'row', gap: 2 }}>
      {[1, 2, 3, 4, 5].map((n) => {
        const filled = (value ?? 0) >= n;
        const icon = (
          <Ionicons
            name={filled ? 'star' : 'star-outline'}
            size={size}
            color={filled ? colors.star : colors.border}
          />
        );
        return onChange ? (
          <Pressable
            key={n}
            hitSlop={4}
            accessibilityLabel={t('common.stars', { n })}
            onPress={() => onChange(value === n ? null : n)}>
            {icon}
          </Pressable>
        ) : (
          <View key={n}>{icon}</View>
        );
      })}
    </View>
  );
}

export function Chip({ label, onPress, icon }: { label: string; onPress?: () => void; icon?: IconName }) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        { backgroundColor: colors.surfaceAlt, borderColor: colors.border, opacity: pressed ? 0.7 : 1 },
      ]}>
      {icon ? <Ionicons name={icon} size={14} color={colors.textSecondary} /> : null}
      <AppText variant="small">{label}</AppText>
    </Pressable>
  );
}

const textStyles = StyleSheet.create({
  display: { fontSize: 40, lineHeight: 46, letterSpacing: -0.8 },
  title: { fontSize: 28, letterSpacing: -0.4 },
  heading: { fontSize: 18 },
  body: { fontSize: 16, lineHeight: 24 },
  small: { fontSize: 14, lineHeight: 20 },
  label: { fontSize: 13, letterSpacing: 0.4, textTransform: 'uppercase' },
});

const styles = StyleSheet.create({
  scroll: { flexGrow: 1, alignItems: 'center' },
  content: { width: '100%', maxWidth: MaxContentWidth, gap: Spacing.md },
  card: { borderRadius: Radius.md, borderWidth: StyleSheet.hairlineWidth, padding: Spacing.md, gap: Spacing.sm },
  button: {
    minHeight: 48,
    paddingHorizontal: Spacing.lg,
    borderRadius: Radius.pill,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  iconButton: { padding: 6 },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: Radius.sm,
    borderWidth: 1,
    paddingHorizontal: 12,
  },
  input: { flex: 1, minHeight: 44, fontSize: 16, paddingVertical: 10 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: Radius.pill,
    borderWidth: StyleSheet.hairlineWidth,
  },
});
