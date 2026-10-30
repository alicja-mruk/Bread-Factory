import { render } from '@testing-library/react-native';
import type { ReactElement } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { I18nProvider } from '@/i18n';
import { ThemeProvider } from '@/lib/theme';

const metrics = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
};

/** Renders a component inside the providers the app uses (Polish, system theme, safe area). */
export const renderWithProviders = (ui: ReactElement) =>
  render(
    <SafeAreaProvider initialMetrics={metrics}>
      <I18nProvider>
        <ThemeProvider>{ui}</ThemeProvider>
      </I18nProvider>
    </SafeAreaProvider>,
  );
