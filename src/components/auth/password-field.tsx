import { Ionicons } from '@expo/vector-icons';
import { Pressable } from 'react-native';

import { Field } from '@/components/ui';
import { useI18n } from '@/i18n';
import { useTheme } from '@/lib/theme';

/** Password input with a show / hide button. */
export const PasswordField = ({
  value,
  onChangeText,
  onSubmitEditing,
  visible,
  onToggleVisible,
  isNewPassword,
}: {
  value: string;
  onChangeText: (value: string) => void;
  onSubmitEditing: () => void;
  visible: boolean;
  onToggleVisible: () => void;
  /** True when creating an account, so password managers offer to generate one. */
  isNewPassword: boolean;
}) => {
  const { t } = useI18n();
  const { colors } = useTheme();
  return (
    <Field
      label={t('signIn.password')}
      icon="lock-closed-outline"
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
          onPress={onToggleVisible}>
          <Ionicons name={visible ? 'eye-off-outline' : 'eye-outline'} size={20} color={colors.textSecondary} />
        </Pressable>
      }
    />
  );
};
