import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Switch, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import type { IconName } from '@/components/ui/icons';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/lib/theme';

type SwitchRowProps = {
  label: string;
  help?: string;
  icon?: IconName;
  value: boolean;
  onChange: (value: boolean) => void;
};

export const SwitchRow = ({ label, help, icon, value, onChange }: SwitchRowProps) => {
  const { colors } = useTheme();

  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityState={{ checked: value }}
      onPress={() => onChange(!value)}
      style={[
        styles.row,
        {
          backgroundColor: colors.surfaceAlt,
          borderColor: value ? colors.primary : colors.border,
        },
      ]}
    >
      {icon ? (
        <Ionicons name={icon} size={22} color={value ? colors.primary : colors.textSecondary} />
      ) : null}
      <View style={styles.text}>
        <AppText style={{ fontWeight: '600' }}>{label}</AppText>
        {help ? (
          <AppText variant="small" secondary>
            {help}
          </AppText>
        ) : null}
      </View>
      <Switch
        value={value}
        onValueChange={onChange}
        trackColor={{ false: colors.border, true: colors.primary }}
        thumbColor="#fff"
        importantForAccessibility="no-hide-descendants"
        accessibilityElementsHidden
      />
    </Pressable>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm + 4,
    padding: Spacing.md,
    borderRadius: Radius.md,
    borderWidth: 1,
  },
  text: { flex: 1, gap: 2 },
});
