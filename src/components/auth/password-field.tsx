import { Ionicons } from '@expo/vector-icons';
import type { Ref } from 'react';
import { Pressable } from 'react-native';

import { Field, type FieldInputRef } from '@/components/ui';
import { useI18n } from '@/i18n';
import { useTheme } from '@/lib/theme';

type PasswordFieldProps = {
  value: string;
  onChangeText: (value: string) => void;
  onSubmitEditing: () => void;
  visible: boolean;
  onToggleVisible: () => void;
  isNewPassword: boolean;
  inputRef?: Ref<FieldInputRef>;
};

export const PasswordField = ({
  value,
  onChangeText,
  onSubmitEditing,
  visible,
  onToggleVisible,
  isNewPassword,
  inputRef,
}: PasswordFieldProps) => {
  const { t } = useI18n();
  const { colors } = useTheme();

  return (
    <Field
      inputRef={inputRef}
      label={t('signIn.password')}
      icon="lock-closed-outline"
      returnKeyType="go"
      value={value}
      onChangeText={onChangeText}
      secureTextEntry={!visible}
      autoCapitalize="none"
      autoComplete={isNewPassword ? 'new-password' : 'current-password'}
      textContentType={isNewPassword ? 'newPassword' : 'password'}
      onSubmitEditing={onSubmitEditing}
      right={
        <Pressable
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={visible ? t('signIn.hidePassword') : t('signIn.showPassword')}
          onPress={onToggleVisible}
        >
          <Ionicons
            name={visible ? 'eye-off-outline' : 'eye-outline'}
            size={20}
            color={colors.textSecondary}
          />
        </Pressable>
      }
    />
  );
};
