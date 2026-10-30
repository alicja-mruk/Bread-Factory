import { useState } from 'react';
import { View } from 'react-native';

import { AppText, Button, Card, Field, Screen, notify } from '@/components/ui';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';

export default function SignIn() {
  const [mode, setMode] = useState<'in' | 'up'>('in');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit() {
    if (!email || !password) return notify('Enter your e-mail and password');
    setBusy(true);
    try {
      if (mode === 'in') {
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (error) throw error;
      } else {
        const { data, error } = await supabase.auth.signUp({ email: email.trim(), password });
        if (error) throw error;
        if (!data.session) notify('Check your inbox', 'Confirm your e-mail address, then sign in.');
      }
    } catch (e) {
      notify('Could not continue', (e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen>
      <View style={{ height: 48 }} />
      <AppText style={{ fontSize: 56 }}>🍞</AppText>
      <AppText variant="title">Chlebek</AppText>
      <AppText secondary>Your bread journal: photos, flours, recipes and notes.</AppText>

      {!isSupabaseConfigured ? (
        <Card>
          <AppText variant="heading">Backend not configured</AppText>
          <AppText variant="small" secondary>
            Copy .env.example to .env, fill in your Supabase URL and anon key, and restart Expo. See the README.
          </AppText>
        </Card>
      ) : null}

      <Card style={{ gap: 14 }}>
        <Field
          label="E-mail"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
          autoComplete="email"
        />
        <Field
          label="Password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          autoComplete={mode === 'in' ? 'current-password' : 'new-password'}
          onSubmitEditing={submit}
        />
        <Button label={mode === 'in' ? 'Sign in' : 'Create account'} onPress={submit} loading={busy} />
        <Button
          variant="secondary"
          label={mode === 'in' ? 'I need an account' : 'I already have an account'}
          onPress={() => setMode(mode === 'in' ? 'up' : 'in')}
        />
      </Card>
    </Screen>
  );
}
