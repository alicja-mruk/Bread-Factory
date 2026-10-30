import { Ionicons } from '@expo/vector-icons';
import type { ReactNode } from 'react';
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

type FieldProps = TextInputProps & {
  label: string;
  suffix?: string;
  icon?: IconName;
  right?: ReactNode;
};

export const Field = ({ label, suffix, icon, right, multiline, style, ...rest }: FieldProps) => {
  const { colors } = useTheme();
  return (
    <View style={[{ gap: 6, minWidth: 0 }, style as StyleProp<ViewStyle>]}>
      <AppText variant="label" secondary>
        {label}
      </AppText>
      <View style={[styles.inputWrap, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        {icon ? <Ionicons name={icon} size={18} color={colors.textSecondary} style={{ marginRight: 10 }} /> : null}
        <TextInput
          accessibilityLabel={label || undefined}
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
