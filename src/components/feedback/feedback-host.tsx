import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ConfirmDialog } from '@/components/feedback/confirm-dialog';
import { ToastItem } from '@/components/feedback/toast-item';
import { Spacing } from '@/constants/theme';
import { useFeedback } from '@/lib/feedback';

/** Renders toasts and the confirm dialog. Mount once, inside the providers. */
export const FeedbackHost = () => {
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
};

const styles = StyleSheet.create({
  host: {
    position: 'absolute',
    left: Spacing.md,
    right: Spacing.md,
    alignItems: 'center',
    gap: Spacing.sm,
    zIndex: 1000,
  },
});
