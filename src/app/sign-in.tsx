import { ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';

import { AuthForm } from '@/components/auth/auth-form';
import { BrandPanel } from '@/components/auth/brand-panel';
import { Hero } from '@/components/auth/hero';
import { ThemeToggle } from '@/components/auth/theme-toggle';
import { Spacing } from '@/constants/theme';
import { useAuthForm } from '@/hooks/use-auth-form';
import { useTheme } from '@/lib/theme';

const WIDE_BREAKPOINT = 900;

const SignIn = () => {
  const { colors } = useTheme();
  const { width } = useWindowDimensions();
  const form = useAuthForm();

  if (width >= WIDE_BREAKPOINT) {
    return (
      <View style={{ flex: 1, flexDirection: 'row', backgroundColor: colors.background }}>
        <BrandPanel />
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={styles.formPane}
          keyboardShouldPersistTaps="handled"
        >
          <AuthForm form={form} />
        </ScrollView>
        <ThemeToggle />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">
        <Hero />
        <View style={styles.formPane}>
          <AuthForm form={form} />
        </View>
      </ScrollView>
      <ThemeToggle />
    </View>
  );
};

const styles = StyleSheet.create({
  formPane: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', padding: Spacing.lg },
});

export default SignIn;
