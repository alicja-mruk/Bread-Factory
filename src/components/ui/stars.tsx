import { Ionicons } from '@expo/vector-icons';
import { Pressable, View } from 'react-native';

import { useI18n } from '@/i18n';
import { useTheme } from '@/lib/theme';

type StarsProps = {
  value: number | null;
  onChange?: (v: number | null) => void;
  size?: number;
};

export const Stars = ({ value, onChange, size = 18 }: StarsProps) => {
  const { colors } = useTheme();
  const { t } = useI18n();
  return (
    <View style={{ flexDirection: 'row', gap: 2 }}>
      {[1, 2, 3, 4, 5].map((n) => {
        const filled = (value ?? 0) >= n;
        const icon = (
          <Ionicons
            name={filled ? 'star' : 'star-outline'}
            size={size}
            color={filled ? colors.star : colors.border}
          />
        );
        return onChange ? (
          <Pressable
            key={n}
            hitSlop={4}
            accessibilityLabel={t('common.stars', { n })}
            onPress={() => onChange(value === n ? null : n)}>
            {icon}
          </Pressable>
        ) : (
          <View key={n}>{icon}</View>
        );
      })}
    </View>
  );
};
