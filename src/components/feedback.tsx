import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { Animated, Modal, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText, Button } from '@/components/ui';
import { MaxContentWidth, Radius, Spacing } from '@/constants/theme';
import { useI18n } from '@/i18n';
import { useFeedback, type Toast, type ToastKind } from '@/lib/feedback';
import { useTheme } from '@/lib/theme';

const DURATION: Record<ToastKind, number> = { error: 6000, info: 4000, success: 3000 };
const ICONS: Record<ToastKind, keyof typeof Ionicons.glyphMap> = {
  error: 'alert-circle',
  info: 'information-circle',
  success: 'checkmark-circle',
};

/** Renders toasts and the confirm dialog. Mount once, inside the providers. */
export function FeedbackHost() {
  const toasts = useFeedback((s) => s.toasts);
  const insets = useSafeAreaInsets();

  return (
    <>
      <View pointerEvents="box-none" style={[styles.host, { top: insets.top + Spacing.sm }]}>
        {toasts.map((toast) => (
          <ToastItem key={toast.id} toast={toast} />
        ))}
      </View>
      <ConfirmDialog />
    </>
  );
}

function ToastItem({ toast }: { toast: Toast }) {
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
}

function ConfirmDialog() {
  const { colors } = useTheme();
  const { t } = useI18n();
  const dialog = useFeedback((s) => s.dialog);
  const close = useFeedback((s) => s.closeDialog);

  return (
    <Modal visible={!!dialog} transparent animationType="fade" onRequestClose={() => close(false)}>
      <View style={styles.backdrop}>
        <View style={[styles.dialog, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <AppText variant="heading">{dialog?.title}</AppText>
          <AppText secondary>{dialog?.message}</AppText>
          <View style={{ flexDirection: 'row', gap: 8, marginTop: Spacing.sm }}>
            <Button style={{ flex: 1 }} variant="secondary" label={t('common.cancel')} onPress={() => close(false)} />
            <Button style={{ flex: 1 }} variant="danger" label={dialog?.confirmLabel ?? ''} onPress={() => close(true)} />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  host: {
    position: 'absolute',
    left: Spacing.md,
    right: Spacing.md,
    alignItems: 'center',
    gap: Spacing.sm,
    zIndex: 1000,
  },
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
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.lg,
  },
  dialog: {
    width: '100%',
    maxWidth: 420,
    borderRadius: Radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    padding: Spacing.lg,
    gap: Spacing.sm,
  },
});
