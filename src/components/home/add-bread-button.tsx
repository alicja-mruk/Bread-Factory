import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { StyleSheet } from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';

import { PressableScale } from '@/components/motion/pressable-scale';
import { useI18n } from '@/i18n';
import { useTheme } from '@/lib/theme';

export const AddBreadButton = () => {
  const { colors } = useTheme();
  const { t } = useI18n();

  return (
    <Animated.View entering={ZoomIn.delay(350).springify().damping(14)} style={styles.position}>
      <PressableScale
        scaleTo={0.9}
        accessibilityLabel={t('home.add')}
        accessibilityRole="button"
        onPress={() => router.push('/bread/edit')}
        style={[styles.fab, { backgroundColor: colors.primary }]}
      >
        <Ionicons name="add" size={32} color={colors.onPrimary} />
      </PressableScale>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  position: { position: 'absolute', right: 24, bottom: 32 },
  fab: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
});
