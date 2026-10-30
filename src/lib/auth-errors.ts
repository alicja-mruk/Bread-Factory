import type { TranslationKey } from '@/i18n';

export type AuthErrorLike = { code?: string; message: string };

const CODE_KEYS = new Map<string, TranslationKey>([
  ['invalid_credentials', 'signIn.invalidCredentials'],
  ['user_already_exists', 'signIn.userExists'],
  ['weak_password', 'signIn.weakPassword'],
  ['email_not_confirmed', 'signIn.emailNotConfirmed'],
]);

/** Maps a Supabase auth error to a translation key, or null when the raw message should be shown. */
export const authErrorKey = (error: AuthErrorLike): TranslationKey | null => {
  const byCode = error.code ? CODE_KEYS.get(error.code) : undefined;
  if (byCode) return byCode;
  if (/fetch|network/i.test(error.message)) return 'signIn.network';
  return null;
};
