import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { MaxContentWidth, Spacing } from '@/constants/theme';
import { useTheme } from '@/lib/theme';

type ScreenProps = {
  children: ReactNode;
  scroll?: boolean;
  padded?: boolean;
  maxWidth?: number;
};

export const Screen = ({ children, scroll = true, padded = true, maxWidth }: ScreenProps) => {
  const { colors } = useTheme();
  const inner = (
    <View
      style={[styles.content, maxWidth ? { maxWidth } : null, padded && { padding: Spacing.md }]}
    >
      {children}
    </View>
  );

  return scroll ? (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={styles.scroll}
      keyboardShouldPersistTaps="handled"
      contentInsetAdjustmentBehavior="automatic"
    >
      {inner}
    </ScrollView>
  ) : (
    <View style={{ flex: 1, backgroundColor: colors.background }}>{inner}</View>
  );
};

const styles = StyleSheet.create({
  scroll: { flexGrow: 1, alignItems: 'center' },
  content: { width: '100%', maxWidth: MaxContentWidth, gap: Spacing.md },
});
