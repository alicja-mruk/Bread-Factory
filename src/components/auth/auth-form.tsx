import { useRef } from 'react';
import { StyleSheet, View } from 'react-native';

import { NotConfiguredNotice } from '@/components/auth/not-configured-notice';
import { PasswordField } from '@/components/auth/password-field';
import { SegmentedControl } from '@/components/auth/segmented-control';
import { StableText } from '@/components/auth/stable-text';
import { Button, Field, type FieldInputRef } from '@/components/ui';
import type { AuthFormState, AuthMode } from '@/hooks/use-auth-form';
import { useI18n } from '@/i18n';
import { isSupabaseConfigured } from '@/lib/supabase';

type AuthFormProps = { form: AuthFormState };

export const AuthForm = ({ form }: AuthFormProps) => {
  const { t } = useI18n();

  const {
    mode,
    setMode,
    email,
    setEmail,
    password,
    setPassword,
    showPassword,
    toggleShowPassword,
    busy,
    submit,
  } = form;
  const passwordRef = useRef<FieldInputRef>(null);

  const isSignIn = mode === 'in';
  const options: { value: AuthMode; label: string }[] = [
    { value: 'in', label: t('signIn.submitIn') },
    { value: 'up', label: t('signIn.submitUp') },
  ];

  return (
    <View style={styles.form}>
      <SegmentedControl options={options} value={mode} onChange={setMode} />

      <View style={{ gap: 4 }}>
        <StableText
          variant="title"
          style={{ fontSize: 26 }}
          texts={[t('signIn.title.in'), t('signIn.title.up')]}
          active={isSignIn ? 0 : 1}
        />
        <StableText
          secondary
          texts={[t('signIn.subtitle.in'), t('signIn.subtitle.up')]}
          active={isSignIn ? 0 : 1}
        />
      </View>

      {!isSupabaseConfigured ? <NotConfiguredNotice /> : null}

      <Field
        label={t('signIn.email')}
        icon="mail-outline"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType="email-address"
        autoComplete="email"
        textContentType="emailAddress"
        returnKeyType="next"
        submitBehavior="submit"
        onSubmitEditing={() => passwordRef.current?.focus()}
      />
      <PasswordField
        inputRef={passwordRef}
        value={password}
        onChangeText={setPassword}
        onSubmitEditing={submit}
        visible={showPassword}
        onToggleVisible={toggleShowPassword}
        isNewPassword={!isSignIn}
      />

      <Button
        label={isSignIn ? t('signIn.submitIn') : t('signIn.submitUp')}
        icon={isSignIn ? 'log-in-outline' : 'person-add-outline'}
        onPress={submit}
        loading={busy}
        style={{ marginTop: 4 }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  form: { width: '100%', maxWidth: 420, gap: 18 },
});
