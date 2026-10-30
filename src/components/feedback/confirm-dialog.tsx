import { Modal, StyleSheet, View } from 'react-native';

import { AppText, Button } from '@/components/ui';
import { Radius, Spacing } from '@/constants/theme';
import { useI18n } from '@/i18n';
import { useFeedback } from '@/lib/feedback';
import { useTheme } from '@/lib/theme';

export const ConfirmDialog = () => {
  const { colors } = useTheme();
  const { t } = useI18n();
  const dialog = useFeedback((s) => s.dialog);
  const close = useFeedback((s) => s.closeDialog);

  return (
    <Modal visible={!!dialog} transparent animationType="fade" onRequestClose={() => close(false)}>
      <View style={styles.backdrop}>
        <View
          style={[styles.dialog, { backgroundColor: colors.surface, borderColor: colors.border }]}
        >
          <AppText variant="heading">{dialog?.title}</AppText>
          <AppText secondary>{dialog?.message}</AppText>
          <View style={{ flexDirection: 'row', gap: 8, marginTop: Spacing.sm }}>
            <Button
              style={{ flex: 1 }}
              variant="secondary"
              label={t('common.cancel')}
              onPress={() => close(false)}
            />
            <Button
              style={{ flex: 1 }}
              variant="danger"
              label={dialog?.confirmLabel ?? ''}
              onPress={() => close(true)}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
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
