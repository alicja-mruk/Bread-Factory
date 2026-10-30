import { useState } from 'react';

import { useI18n } from '@/i18n';
import { authErrorKey, type AuthErrorLike } from '@/lib/auth-errors';
import { notify } from '@/lib/feedback';
import { supabase } from '@/lib/supabase';

export type AuthMode = 'in' | 'up';

/** State and submit logic of the sign-in / sign-up form. */
export const useAuthForm = () => {
  const { t } = useI18n();
  const [mode, setMode] = useState<AuthMode>('in');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    if (!email.trim() || !password) return notify(t('signIn.missing'));
    setBusy(true);
    try {
      if (mode === 'in') {
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (error) throw error;
      } else {
        const { data, error } = await supabase.auth.signUp({ email: email.trim(), password });
        if (error) throw error;
        if (!data.session) notify(t('signIn.checkInbox'), t('signIn.confirmEmail'), 'info');
      }
    } catch (e) {
      const error = e as AuthErrorLike;
      const key = authErrorKey(error);
      notify(t(mode === 'in' ? 'signIn.failedIn' : 'signIn.failedUp'), key ? t(key) : error.message);
    } finally {
      setBusy(false);
    }
  };

  return {
    mode,
    setMode,
    email,
    setEmail,
    password,
    setPassword,
    showPassword,
    toggleShowPassword: () => setShowPassword((v) => !v),
    busy,
    submit,
  };
};

export type AuthFormState = ReturnType<typeof useAuthForm>;
