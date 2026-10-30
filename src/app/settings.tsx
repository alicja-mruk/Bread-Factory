import { View } from 'react-native';

import { AppText, Button, Card, Chip, Screen } from '@/components/ui';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/lib/supabase';
import { useTheme, type ThemePreference } from '@/lib/theme';

const OPTIONS: { value: ThemePreference; label: string }[] = [
  { value: 'system', label: 'System' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
];

export default function Settings() {
  const { preference, setPreference, colors } = useTheme();
  const { session } = useAuth();

  return (
    <Screen>
      <Card>
        <AppText variant="label" secondary>
          Appearance
        </AppText>
        <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
          {OPTIONS.map((o) => (
            <View
              key={o.value}
              style={{
                borderRadius: 999,
                borderWidth: 2,
                borderColor: preference === o.value ? colors.primary : 'transparent',
              }}>
              <Chip label={o.label} onPress={() => setPreference(o.value)} />
            </View>
          ))}
        </View>
      </Card>

      <Card>
        <AppText variant="label" secondary>
          Account
        </AppText>
        <AppText>{session?.user.email}</AppText>
        <Button variant="secondary" icon="log-out-outline" label="Sign out" onPress={() => supabase.auth.signOut()} />
      </Card>
    </Screen>
  );
}
