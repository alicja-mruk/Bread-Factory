import { StyleSheet, View } from 'react-native';

import { BreadIcon } from '@/components/ui';
import { useTheme } from '@/lib/theme';

export const BrandLogo = () => {
  const { colors } = useTheme();

  return (
    <View style={[styles.logo, { backgroundColor: colors.onPrimary }]}>
      <BreadIcon size={44} color={colors.primary} />
    </View>
  );
};

const styles = StyleSheet.create({
  logo: {
    width: 76,
    height: 76,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
});
