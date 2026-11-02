import { Ionicons } from '@expo/vector-icons';
import { useState, type ComponentRef, type ReactNode, type Ref } from 'react';
import {
  Platform,
  StyleSheet,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';

import { AppText } from '@/components/ui/app-text';
import type { IconName } from '@/components/ui/icons';
import { Font } from '@/constants/fonts';
import { Radius } from '@/constants/theme';
import { useTheme } from '@/lib/theme';

export type FieldInputRef = ComponentRef<typeof TextInput>;

type FieldProps = TextInputProps & {
  label: string;
  suffix?: string;
  icon?: IconName;
  right?: ReactNode;
  inputRef?: Ref<FieldInputRef>;
};

export const Field = ({
  label,
  suffix,
  icon,
  right,
  inputRef,
  multiline,
  style,
  ...rest
}: FieldProps) => {
  const { colors } = useTheme();
  const [focused, setFocused] = useState(false);

  return (
    <View style={[{ gap: 6, minWidth: 0 }, style as StyleProp<ViewStyle>]}>
      {label ? (
        <AppText variant="label" secondary numberOfLines={1}>
          {label}
        </AppText>
      ) : null}
      <View
        style={[
          styles.inputWrap,
          {
            backgroundColor: focused ? colors.surface : colors.surfaceAlt,
            borderColor: focused ? colors.primary : 'transparent',
          },
        ]}
      >
        {icon ? (
          <Ionicons
            name={icon}
            size={18}
            color={colors.textSecondary}
            style={{ marginRight: 10 }}
          />
        ) : null}
        <TextInput
          ref={inputRef}
          accessibilityLabel={label || undefined}
          {...rest}
          onFocus={(event) => {
            setFocused(true);
            rest.onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
            rest.onBlur?.(event);
          }}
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
};

const styles = StyleSheet.create({
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: Radius.sm,
    borderWidth: 1,
    paddingHorizontal: 12,
    overflow: 'hidden',
  },
  input: { flex: 1, minWidth: 0, minHeight: 44, fontSize: 16, paddingVertical: 10 },
});
