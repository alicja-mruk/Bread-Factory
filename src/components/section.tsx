import { Ionicons } from '@expo/vector-icons';
import { useState, type ReactNode } from 'react';
import { Pressable, View } from 'react-native';

import { AppText, Card, type IconName } from '@/components/ui';
import { useTheme } from '@/lib/theme';

/** A card with a tappable header that folds its content, to keep long forms manageable. */
export const Section = ({
  title,
  icon,
  children,
  defaultOpen = true,
}: {
  title: string;
  icon: IconName;
  children: ReactNode;
  defaultOpen?: boolean;
}) => {
  const { colors } = useTheme();
  const [open, setOpen] = useState(defaultOpen);

  return (
    <Card style={{ gap: 0, paddingVertical: 4 }}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        onPress={() => setOpen((v) => !v)}
        style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 12 }}>
        <Ionicons name={icon} size={20} color={colors.primary} />
        <AppText variant="heading" style={{ flex: 1 }}>
          {title}
        </AppText>
        <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={18} color={colors.textSecondary} />
      </Pressable>
      {open ? <View style={{ gap: 14, paddingBottom: 12 }}>{children}</View> : null}
    </Card>
  );
};
