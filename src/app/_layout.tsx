import {
  DMSans_400Regular,
  DMSans_500Medium,
  DMSans_600SemiBold,
  DMSans_700Bold,
} from '@expo-google-fonts/dm-sans';
import { Fraunces_600SemiBold, Fraunces_700Bold } from '@expo-google-fonts/fraunces';
import { useFonts } from 'expo-font';
import { QueryClientProvider } from '@tanstack/react-query';
import { Stack, usePathname } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { Platform, View } from 'react-native';

import { FeedbackHost } from '@/components/feedback';
import { PulsingBread } from '@/components/skeleton';
import { Font } from '@/constants/fonts';
import { I18nProvider, useI18n } from '@/i18n';
import { initAnalytics, trackScreen } from '@/lib/analytics';
import { AuthProvider, useAuth } from '@/lib/auth';
import { queryClient } from '@/api/query';
import { ThemeProvider, useTheme } from '@/lib/theme';

SplashScreen.preventAutoHideAsync().catch(() => {});

const RootStack = () => {
  const { colors, scheme } = useTheme();
  const { t } = useI18n();
  const { session, loading } = useAuth();
  const pathname = usePathname();
  const [analyticsReady, setAnalyticsReady] = useState(false);

  useEffect(() => {
    initAnalytics().then(() => setAnalyticsReady(true));
  }, []);

  useEffect(() => {
    if (analyticsReady) trackScreen(pathname);
  }, [analyticsReady, pathname]);

  if (loading) {
    return (
      <View
        style={{
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: colors.background,
        }}
      >
        <PulsingBread />
      </View>
    );
  }

  return (
    <>
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.background },
          headerTintColor: colors.text,
          headerShadowVisible: false,
          headerTitleStyle: { fontFamily: Font.displaySemibold, fontSize: 20 },
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Protected guard={!!session}>
          <Stack.Screen name="index" options={{ title: t('nav.home') }} />
          <Stack.Screen name="bread/[id]" options={{ title: '' }} />
          <Stack.Screen
            name="bread/edit"
            options={{ title: t('nav.newBread'), presentation: 'modal' }}
          />
          <Stack.Screen name="settings" options={{ title: t('nav.settings') }} />
          <Stack.Screen name="tools/index" options={{ title: t('nav.tools') }} />
          <Stack.Screen name="starters/index" options={{ title: t('nav.starters') }} />
          <Stack.Screen name="starters/[id]" options={{ title: t('nav.starter') }} />
          <Stack.Screen name="admin" options={{ title: t('nav.admin') }} />
          <Stack.Screen name="community" options={{ title: t('nav.community') }} />
          <Stack.Screen name="compare" options={{ title: t('nav.compare') }} />
          <Stack.Screen name="bread/timers" options={{ title: t('nav.timers') }} />
          <Stack.Screen name="stats" options={{ title: t('nav.stats') }} />
          <Stack.Screen name="bread/scale" options={{ title: t('nav.scale') }} />
          <Stack.Screen name="tools/water" options={{ title: t('nav.water') }} />
          <Stack.Screen name="tools/planner" options={{ title: t('nav.planner') }} />
          <Stack.Screen name="tools/shopping" options={{ title: t('nav.shopping') }} />
        </Stack.Protected>
        <Stack.Protected guard={!session}>
          <Stack.Screen name="sign-in" options={{ headerShown: false }} />
        </Stack.Protected>
      </Stack>
    </>
  );
};

const RootLayout = () => {
  const [fontsLoaded, fontError] = useFonts({
    [Font.regular]: DMSans_400Regular,
    [Font.medium]: DMSans_500Medium,
    [Font.semibold]: DMSans_600SemiBold,
    [Font.bold]: DMSans_700Bold,
    [Font.displaySemibold]: Fraunces_600SemiBold,
    [Font.display]: Fraunces_700Bold,
  });
  const ready = fontsLoaded || !!fontError;

  useEffect(() => {
    if (ready) SplashScreen.hideAsync().catch(() => {});
  }, [ready]);

  if (!ready && Platform.OS !== 'web') return null;

  return (
    <QueryClientProvider client={queryClient}>
      <I18nProvider>
        <ThemeProvider>
          <AuthProvider>
            <RootStack />
            <FeedbackHost />
          </AuthProvider>
        </ThemeProvider>
      </I18nProvider>
    </QueryClientProvider>
  );
};

export default RootLayout;
