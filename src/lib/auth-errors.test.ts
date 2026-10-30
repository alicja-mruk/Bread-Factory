import { authErrorKey } from '@/lib/auth-errors';

describe('authErrorKey', () => {
  it.each([
    ['invalid_credentials', 'signIn.invalidCredentials'],
    ['user_already_exists', 'signIn.userExists'],
    ['weak_password', 'signIn.weakPassword'],
    ['email_not_confirmed', 'signIn.emailNotConfirmed'],
  ])('maps the code %s to %s', (code, key) => {
    expect(authErrorKey({ code, message: 'whatever' })).toBe(key);
  });

  it('recognises network failures from the message', () => {
    expect(authErrorKey({ message: 'TypeError: Failed to fetch' })).toBe('signIn.network');
    expect(authErrorKey({ message: 'Network request failed' })).toBe('signIn.network');
  });

  it('prefers the error code over the message', () => {
    expect(authErrorKey({ code: 'invalid_credentials', message: 'Failed to fetch' })).toBe(
      'signIn.invalidCredentials',
    );
  });

  it('returns null for unknown errors so the raw message is shown', () => {
    expect(authErrorKey({ code: 'something_new', message: 'Database exploded' })).toBeNull();
    expect(authErrorKey({ message: 'Oops' })).toBeNull();
  });
});
