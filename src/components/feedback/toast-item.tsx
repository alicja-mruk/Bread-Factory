import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { Animated, Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui';
import { MaxContentWidth, Radius } from '@/constants/theme';
import { useFeedback, type Toast, type ToastKind } from '@/lib/feedback';
import { useTheme } from '@/lib/theme';

const DURATION: Record<ToastKind, number> = { error: 6000, info: 4000, success: 3000 };
const ICONS: Record<ToastKind, keyof typeof Ionicons.glyphMap> = {
  error: 'alert-circle',
  info: 'information-circle',
  success: 'checkmark-circle',
};

export const ToastItem = ({ toast }: { toast: Toast }) => {
  const { colors } = useTheme();
  const dismiss = useFeedback((s) => s.dismiss);
  const [opacity] = useState(() => new Animated.Value(0));
  const accent = toast.kind === 'error' ? colors.danger : toast.kind === 'success' ? colors.primary : colors.textSecondary;

  useEffect(() => {
    Animated.timing(opacity, { toValue: 1, duration: 180, useNativeDriver: true }).start();
    const timer = setTimeout(() => dismiss(toast.id), DURATION[toast.kind]);
    return () => clearTimeout(timer);
  }, [dismiss, opacity, toast.id, toast.kind]);

  return (
    <Animated.View
      accessibilityRole="alert"
      accessibilityLiveRegion="assertive"
      style={{
        opacity,
        transform: [{ translateY: opacity.interpolate({ inputRange: [0, 1], outputRange: [-12, 0] }) }],
      }}>
      <Pressable
        onPress={() => dismiss(toast.id)}
        style={[styles.toast, { backgroundColor: colors.surface, borderColor: colors.border, borderLeftColor: accent }]}>
        <Ionicons name={ICONS[toast.kind]} size={22} color={accent} />
        <View style={{ flex: 1, gap: 2 }}>
          <AppText style={{ fontWeight: '700' }}>{toast.title}</AppText>
          {toast.message ? (
            <AppText variant="small" secondary>
              {toast.message}
            </AppText>
          ) : null}
        </View>
      </Pressable>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  toast: {
    width: '100%',
    maxWidth: MaxContentWidth,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    padding: 14,
    borderRadius: Radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 8,
  },
});
