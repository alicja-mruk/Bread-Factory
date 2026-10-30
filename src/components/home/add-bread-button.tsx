import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, StyleSheet } from 'react-native';

import { useI18n } from '@/i18n';
import { useTheme } from '@/lib/theme';

/** Floating "+" button that opens the new-bread form. */
export const AddBreadButton = () => {
  const { colors } = useTheme();
  const { t } = useI18n();
  return (
    <Pressable
      accessibilityLabel={t('home.add')}
      accessibilityRole="button"
      onPress={() => router.push('/bread/edit')}
      style={({ pressed }) => [styles.fab, { backgroundColor: colors.primary, opacity: pressed ? 0.85 : 1 }]}>
      <Ionicons name="add" size={32} color={colors.onPrimary} />
    </Pressable>
  );
};

const styles = StyleSheet.create({
  fab: {
    position: 'absolute',
    right: 24,
    bottom: 32,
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
