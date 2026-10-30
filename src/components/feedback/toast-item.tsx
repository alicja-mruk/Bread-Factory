import { Ionicons } from '@expo/vector-icons';
import { useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown, FadeOutUp, LinearTransition } from 'react-native-reanimated';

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

type ToastItemProps = { toast: Toast };

export const ToastItem = ({ toast }: ToastItemProps) => {
  const { colors } = useTheme();
  const dismiss = useFeedback((s) => s.dismiss);
  const accent =
    toast.kind === 'error'
      ? colors.danger
      : toast.kind === 'success'
        ? colors.primary
        : colors.textSecondary;

  useEffect(() => {
    const timer = setTimeout(() => dismiss(toast.id), DURATION[toast.kind]);

    return () => clearTimeout(timer);
  }, [dismiss, toast.id, toast.kind]);

  return (
    <Animated.View
      accessibilityRole="alert"
      accessibilityLiveRegion="assertive"
      entering={FadeInDown.duration(220)}
      exiting={FadeOutUp.duration(180)}
      layout={LinearTransition.duration(200)}
      style={{ width: '100%', maxWidth: MaxContentWidth }}
    >
      <Pressable
        onPress={() => dismiss(toast.id)}
        style={[
          styles.toast,
          { backgroundColor: colors.surface, borderColor: colors.border, borderLeftColor: accent },
        ]}
      >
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
